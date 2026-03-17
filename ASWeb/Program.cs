using ASWeb.LoggingFiles.Implementation;
using ASWeb.LoggingFiles.Interface;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using NLog;
using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);

var SESSION_TIMEOUT_IN_HOURS = builder.Configuration.GetValue<int>("SessionSettings:TimeoutHours");
var LOGIN_URL = "/Account/Index";
var LOGOUT_URL = "/Account/LogOut";
var COOKIE_NAME = "CustomAS_CookieName";

builder.Services.AddControllersWithViews().AddRazorRuntimeCompilation();
LogManager.LoadConfiguration("nlog.config");
builder.Services.AddSingleton<ILog>(new Log(LogManager.GetLogger("AS")));
builder.Services.AddSingleton<IConfiguration>(builder.Configuration);
builder.Services.AddDistributedMemoryCache();
builder.Services.AddSession(options =>
{
    options.IdleTimeout = TimeSpan.FromHours(SESSION_TIMEOUT_IN_HOURS);
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true;
    options.Cookie.MaxAge = TimeSpan.FromHours(SESSION_TIMEOUT_IN_HOURS);
});

builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = COOKIE_NAME ?? "DefaultCookieName";
        options.LoginPath = LOGIN_URL;
        options.LogoutPath = LOGOUT_URL;
        options.Cookie.HttpOnly = true;
        options.ExpireTimeSpan = TimeSpan.FromHours(SESSION_TIMEOUT_IN_HOURS);
        options.SlidingExpiration = true;

        if (builder.Environment.IsProduction())
        {
            options.Cookie.SecurePolicy = CookieSecurePolicy.None;
            options.Cookie.SameSite = SameSiteMode.Lax;
        }
        else
        {
            options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
            options.Cookie.SameSite = SameSiteMode.Strict;
        }
    });

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();
app.UseSession();

app.Use(async (context, next) =>
{
    if (context.Request.Path != LOGIN_URL && context.User.Identity?.IsAuthenticated == true)
    {
        var identity = context.User.Identity as ClaimsIdentity;
        var claim = identity?.Claims.FirstOrDefault(x => x.Type == ClaimTypes.Expiration);

        if (claim != null)
        {
            var sessionTimeout = SESSION_TIMEOUT_IN_HOURS;
            var expirationTime = Convert.ToDateTime(claim.Value);
            var diffInSeconds = (DateTime.Now - expirationTime).TotalSeconds;

            if (diffInSeconds < sessionTimeout * 3600)
            {
                identity.RemoveClaim(claim);
                identity.AddClaim(new Claim(ClaimTypes.Expiration, DateTime.Now.ToString()));

                await context.SignInAsync(
                    CookieAuthenticationDefaults.AuthenticationScheme,
                    new ClaimsPrincipal(identity),
                    new AuthenticationProperties
                    {
                        IsPersistent = true,
                        AllowRefresh = true
                    }
                );
            }
        }
    }

    await next();
});

app.Use(async (context, next) =>
{
    var apiToken = context.Session.GetString("APIToken");
    if (!string.IsNullOrEmpty(apiToken))
    {
        context.Session.SetString("LastActive", DateTime.UtcNow.ToString());
    }
    await next();
});

app.UseAuthentication();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Account}/{action=Index}/{id?}");

app.Run();