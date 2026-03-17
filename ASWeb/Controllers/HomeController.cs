using System.Diagnostics;
using ASWeb.Models;
using Microsoft.AspNetCore.Mvc;

namespace ASWeb.Controllers
{
    public class HomeController : BaseController
    {
        public async Task<IActionResult> Index()
        {
            await SetViewBagProperties(true);
            ViewBag.bmrDetailMenuList = await GetMenus();
            return View();
        }
    }
}
