using System.Net.Http.Headers;
using System.Text;

namespace ASWeb.Common
{
    public class clsStatic
    {
        public static string SUPPORT_MESSAGE = "Something Went Wrong.";
        public static async Task<string> PostApiAsync(string url, string body, string token = null)
        {
            var responseString = string.Empty;
            try
            {
                using (var httpClient = new HttpClient())
                {
                    if (!string.IsNullOrEmpty(token))
                    {
                        httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
                    }

                    var content = new StringContent(body, Encoding.UTF8, "application/json");
                    var response = await httpClient.PostAsync(url, content);
                    responseString = await response.Content.ReadAsStringAsync();
                }
            }
            catch (Exception)
            { }
            return responseString;
        }
        public static async Task<string> GetApiAsync(string url, string token = null, string apiKey = null)
        {
            var responseString = string.Empty;
            try
            {
                using (var httpClient = new HttpClient())
                {
                    if (!string.IsNullOrEmpty(token))
                    {
                        httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
                    }

                    if (!string.IsNullOrEmpty(apiKey))
                    {
                        httpClient.DefaultRequestHeaders.Add("X-API-KEY", apiKey);
                    }

                    responseString = await httpClient.GetStringAsync(url);
                }
            }
            catch (Exception ex)
            {
            }
            return responseString;
        }
    }
}
