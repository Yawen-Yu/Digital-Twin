export const weathers = (App) => {
  // Sunny 晴天; 
  // Cloudy 多云; 
  // PartlyCloudy 少云; 
  // Overcast 阴天; 
  // LightRain 小雨; 
  // ModerateRain 中雨; 
  // HeavyRain 大雨; 
  // LightSnow 小雪; 
  // ModerateSnow 中雪; 
  // HeavySnow 大雪; 
  // Sand 扬尘; 
  // Foggy 雾天; 
  // Haze 雾霾; 
  // 3 过渡时长(单位:秒)
  return {
    setWeather: async (weatherType, transitionDuration = 3) => {
      const res = await App.Environment.SetSceneWeather(weatherType, transitionDuration);
      return { success: true, data: res };
    }
  }
}