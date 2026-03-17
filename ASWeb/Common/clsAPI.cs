using Newtonsoft.Json;

namespace ASWeb.Common
{
    public static class clsAPI
    {
        public static async Task<T> GetAPIModel<T>(string APIURL, string Token = "")
        {
            var Response = await clsStatic.GetApiAsync(APIURL, Token);
            T model = JsonConvert.DeserializeObject<T>(Response);
            return model;
        }
        public static async Task<string> PostAPI<T>(string APIURL, T model)
        {
            var jsonString = JsonConvert.SerializeObject(model, Newtonsoft.Json.Formatting.Indented);
            return await clsStatic.PostApiAsync(APIURL, jsonString);
        }
        public static async Task<string> PostAPIList<T>(string APIURL, List<T> modelList, string Token)
        {
            var jsonString = JsonConvert.SerializeObject(modelList, Formatting.Indented);
            return await clsStatic.PostApiAsync(APIURL, jsonString, Token);
        }
        public static async Task<string> PostAPI<T>(string APIURL, T model, string Token)
        {
            var jsonString = JsonConvert.SerializeObject(model, Formatting.Indented);
            return await clsStatic.PostApiAsync(APIURL, jsonString, Token);
        }
        public static async Task<List<T>> GetAPIListAsyn<T>(string APIURL, string Token = "", string APIKey = "")
        {
            var Response = await clsStatic.GetApiAsync(APIURL, Token, APIKey);
            List<T> List = JsonConvert.DeserializeObject<List<T>>(Response);
            return List;
        }
    }
}
