using ASWeb.Common;
using ASWeb.LoggingFiles.Interface;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Mvc;
using Model;
using Newtonsoft.Json;
using System.Security.Claims;
using System.Text.RegularExpressions;

namespace ASWeb.Controllers
{
    public class AccountController : Controller
    {
        public readonly ILog _loging;
        public IConfiguration _configuration;
        
        public AccountController(IConfiguration configuration, ILog log)
        {
            _configuration = configuration;
            _loging = log;

        }

        public IActionResult Index()
        {
            string ConfigurationAPI = _configuration.GetSection("ConfigurationAPIURL").Value;
            if (!string.IsNullOrEmpty(ConfigurationAPI))
            {
                HttpContext.Session.SetString("ASAPI", ConfigurationAPI);
            }

            return View();
        }

        [HttpPost]
        public async Task<IActionResult> Login(LoginModel model)
        {
            try
            {
                if (string.IsNullOrEmpty(model.UserName) || string.IsNullOrEmpty(model.Password))
                {
                    ViewBag.InvalidUser = "User Name or Password cannot be empty!";
                    return View("Index");
                }
                else
                {
                    string ConfigurationAPI = _configuration.GetSection("ConfigurationAPIURL").Value;
                    if (!string.IsNullOrEmpty(ConfigurationAPI))
                    {
                        HttpContext.Session.SetString("ASAPI", ConfigurationAPI);

                    }
                    var token = await clsAPI.PostAPI<LoginModel>(HttpContext.Session.GetString("ASAPI") + APIURL.Login, model);
                    if (!string.IsNullOrEmpty(token) && token.Contains("Invalid"))
                    {
                        ViewBag.InvalidUser = token;
                        return View("Index");
                    }

                    var claims = new List<Claim>
                    {
                        new Claim(ClaimTypes.Name, model.UserName),
                        new Claim(ClaimTypes.Actor, model.Password),
                        new Claim(ClaimTypes.Expiration, DateTime.Now.ToString())
                    };

                    var claimsIdentity = new ClaimsIdentity(
                        claims, CookieAuthenticationDefaults.AuthenticationScheme);
                    var authProperties = new AuthenticationProperties();

                    await HttpContext.SignInAsync(
                       CookieAuthenticationDefaults.AuthenticationScheme,
                       new ClaimsPrincipal(claimsIdentity),
                       authProperties);

                    TokenModel tokenModel = JsonConvert.DeserializeObject<TokenModel>(token);

                    if (tokenModel != null)
                    {
                        HttpContext.Session.SetString("APIToken", tokenModel.Token);
                        HttpContext.Session.SetString("UserCredentials", model.UserName.Replace(" ", "_") + "_" + model.Password);
                        HttpContext.Session.SetString("UserName", tokenModel.userDetail.UserName);
                        HttpContext.Session.SetString("UserCode", tokenModel.userDetail?.UserCode ?? string.Empty);
                        HttpContext.Session.SetString("UserCode", tokenModel.userDetail?.User ?? string.Empty);
                    }

                    string SessionCredentials = Regex.Replace(HttpContext.Session.GetString("UserCredentials"), @"[^a-zA-Z0-9\s]", "");
                    if (Request.Cookies[SessionCredentials] != null)
                    {
                        Response.Cookies.Delete(SessionCredentials);
                    }
                    CookieOptions options = new CookieOptions();
                    options.Expires = DateTime.Now.AddDays(7);
                    Response.Cookies.Append(SessionCredentials, tokenModel.Token, options);

                    return RedirectToAction("Index", "Home");
                }
            }
            catch (Exception ex)
            {
                _loging.Error($"Error Occured in Account --> Login :{ex.Message} and inner exception is {ex.InnerException?.Message} and stack trace is {ex.StackTrace}");
                return NotFound(clsStatic.SUPPORT_MESSAGE);
            }
        }
        
        public IActionResult LogOut()
        {
            HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            foreach (var cookie in Request.Cookies.Keys)
            {
                Response.Cookies.Delete(cookie);
            }
            string APIToken = HttpContext.Session.GetString("APIToken");
            HttpContext.Session.Remove("APIToken");
            return RedirectToAction("Index", "Account");
        }
    }
}
