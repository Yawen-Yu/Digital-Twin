import { wimControllers } from '@/services/wim/wimControllers';
import { weathers } from '@/utils/wdp/weathers';
import { skyLight } from '@/utils/wdp/skyLight';
import { cameraManager } from '@/utils/wdp/camera';

export const useToolCallHandler = (App) => {
  const cameraControl = cameraManager(App);
  const weatherControl = weathers(App);
  const skyLightControl = skyLight(App);
  const wimControl = wimControllers(App);
  
  const toolFunctions = {
    move_dam_animation: (args) => wimControl.runAlgorithm(0, {
		  dam_id: args.dam_id,
		  heightChange: args.heightChange,
	  }),
    run_water_flood: (args) => wimControl.runAlgorithm(1, {params: args}),
    delete_water_flood: () => wimControl.deleteAlgorithm(2),
    change_weather: (args) => weatherControl.setWeather(args.weatherType, args.transitionDuration || 5),
    set_skylight: (args) => skyLightControl.setSkylight(args.lightTime, args.transitionDuration || 5),
    set_camera_pose: (args) => cameraControl.setCameraPose(args),
    set_camera_movement: (args) => cameraControl.setCameraMovement(args.direction, args.velocity),
    set_camera_rotation: (args) => cameraControl.setCameraRotation(args.direction, args.velocity),
    set_camera_flyto: (args) => cameraControl.setCameraFlyTo(args.targetPosition, args.rotation, args.distance, args.flyTime),
    set_camera_mode: (args) => cameraControl.setCameraMode(args.mode),
    set_camera_stop: () => cameraControl.setCameraStop(),
    set_scene_rotate: (args) => cameraControl.setSceneRotate(args.targetPosition, args.distance, args.flyTime)
  };

  const handle = async (toolCall) => {
    const toolFn = toolFunctions[toolCall.name];
    const success = (await toolFn(toolCall.arguments))?.success ?? false;
    return {
      tool_call_id: toolCall.id,
      role: "tool",
      name: toolCall.name,
      content: JSON.stringify({
        status: success ? "success" : "error",
        message: success ? 
          `请告诉用户工具调用成功` : 
          `请告诉用户工具调用失败`
      })
    };
  };

  return { handle };
};