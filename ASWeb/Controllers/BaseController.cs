using ASWeb.Common;
using Microsoft.AspNetCore.Mvc;
using Model;

namespace ASWeb.Controllers
{
    public class BaseController : Controller
    {
        protected string GetToken()
        {
            return HttpContext.Session.GetString("APIToken");
        }
        protected async Task SetViewBagProperties(bool SetConfiguration = false)
        {
            ViewBag.UserCode = HttpContext.Session.GetString("UserCode");
            ViewBag.UserName = HttpContext.Session.GetString("UserName");
        }
        protected async Task<List<MenuModel>> GetMenus()
        {
            return await clsAPI.GetAPIListAsyn<MenuModel>(string.Format(HttpContext.Session.GetString("ASAPI") + APIURL.GetMenus, HttpContext.Session.GetString("UserCode")), GetToken());
        }
    }
}
