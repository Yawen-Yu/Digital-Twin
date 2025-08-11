export const skyLight = (App) => {
  return {
    setSkylight: async (lightTime, transitionDuration = 3) => {
      const res = await App.Environment.SetSkylightTime(lightTime, transitionDuration);
      return { success: true, data: res };
    }
  }
}