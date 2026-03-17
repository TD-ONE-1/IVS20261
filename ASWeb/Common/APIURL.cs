namespace ASWeb.Common
{
    public static class APIURL
    {
        public static string Login => "/Account/Login";
        public static string GetMenus => "/Menu/GetMenusByUser?UserCode={0}";
    }
}
