// 天气相关工具
export const weatherTools = {
	change_weather: {
		description: '天气修改工具, 当用户要求更改/切换天气时必须调用此工具',
		parameters: {
			weatherType: {
				type: 'string',
				enum: [
					'Sunny',
					'Cloudy',
					'PartlyCloudy',
					'Overcast',
					'LightRain',
					'ModerateRain',
					'HeavyRain',
					'LightSnow',
					'ModerateSnow',
					'HeavySnow',
					'Sand',
					'Foggy',
					'Haze',
				],
				description:
					'目标天气类型：\n- 基础天气：晴天(Sunny)、多云(Cloudy)、少云(PartlyCloudy)、阴天(Overcast)\n- 降水天气：小雨(LightRain)、中雨(ModerateRain)、大雨(HeavyRain)\n- 降雪天气：小雪(LightSnow)、中雪(ModerateSnow)、大雪(HeavySnow)\n- 特殊天气：扬尘(Sand)、雾天(Foggy)、雾霾(Haze)\n-',
			},
			transitionDuration: {
				type: 'number',
				default: 3,
				minimum: 0.5,
				maximum: 30,
				description:
					'天气过渡时长(单位秒) 控制从当前天气到目标天气的平滑过渡时间。取值越小过渡越快 设为0可实现瞬间切换',
			},
		},
	},
};

// 洪水模拟工具
export const floodTools = {
	run_water_flood: {
		description: '淹没模拟算法, 用于模拟洪水淹没等场景',
		parameters: {
			simulationOptions: {
				type: 'object',
				description: '洪水模拟参数配置',
				properties: {
					areaSize: {
						type: 'array',
						items: { type: 'number' },
						minItems: 2,
						maxItems: 2,
						description: '模拟区域尺寸 [长, 宽]',
					},
					waterLevel: {
						type: 'number',
						description: '洪水水位高度（米）',
						minimum: 0,
					},
					flowRate: {
						type: 'number',
						description: '水流速率',
						default: 1.0,
					},
				},
			},
		},
	},
	delete_water_flood: {
		description:
			'淹没模拟算法删除, 在创建新的淹没模拟算法之前, 需要调用该算法删除之前创建的淹没模拟算法',
		parameters: {
			simulationId: {
				type: 'string',
				description: '要删除的洪水模拟实例ID',
			},
		},
	},
};

export const lightTools = {
	set_skylight: {
		description:
			'天空光照控制工具，用于动态调整场景中的天空光照参数，包括光照时间和过渡效果',
		parameters: {
			lightTime: {
				type: 'string',
				pattern: '^([01]?[0-9]|2[0-3]):[0-5][0-9]$',
				description:
					'光照时间(24小时制，格式为HH:MM，如12:30)，控制场景中的时间光照效果',
				examples: ['08:00', '12:30', '18:45'],
			},
			transitionDuration: {
				type: 'number',
				default: 3,
				description: '光照过渡时长(单位秒)，控制光照变化的平滑过渡时间',
				minimum: 0.5,
				maximum: 30,
			},
		},
		required: ['lightTime'],
	},
};

export const damTools = {
	move_dam_animation: {
		description: '水坝闸门升降控制工具，用于创建水坝闸门的垂直升降动画',
		parameters: {
			dam_id: {
				type: 'number',
				enum: [1, 2, 3],
				description: `水坝闸门ID`,
			},
			heightChange: {
				type: 'number',
				minimum: 0,
				maximum: 2,
				description: '闸门高度变化值',
				examples: [0, 1, 2],
			},
		},
		required: ['dam_id', 'height'],
	},
};

// 相机控制工具定义
export const cameraTools = {
	set_camera_movement: {
		description: '控制相机移动方向和速度',
		parameters: {
			direction: {
				type: 'string',
				enum: ['left', 'right', 'up', 'down', 'forward', 'backward'],
				description: '移动方向',
			},
			velocity: {
				type: 'number',
				description: '移动速度(1-100)',
				minimum: 1,
				maximum: 100,
			},
		},
		required: ['direction', 'velocity'],
	},

	set_camera_rotation: {
		description: '控制相机旋转方向和角速度',
		parameters: {
			direction: {
				type: 'string',
				enum: ['up', 'down', 'left', 'right'],
				description: '旋转轴方向',
			},
			velocity: {
				type: 'number',
				description: '旋转速度(角度/秒)',
				minimum: 1,
				maximum: 180,
			},
		},
		required: ['direction', 'velocity'],
	},

	set_camera_pose: {
		description: '设置相机位置和旋转角度',
		parameters: {
			location: {
				type: 'array',
				items: { type: 'number' },
				minItems: 3,
				maxItems: 3,
				description: '相机位置坐标[x,y,z]',
			},
			rotation: {
				type: 'object',
				properties: {
					pitch: {
						type: 'number',
						minimum: -90,
						maximum: 0,
						description: '俯仰角(-90到0度)',
					},
					yaw: {
						type: 'number',
						minimum: -180,
						maximum: 180,
						description: '偏航角(-180到180度)',
					},
				},
				required: ['pitch', 'yaw'],
			},
		},
		required: ['location', 'rotation'],
	},

	set_camera_flyto: {
		description: '控制相机飞向指定目标位置',
		parameters: {
			targetPosition: {
				type: 'array',
				items: { type: 'number' },
				minItems: 3,
				maxItems: 3,
				description: '目标位置坐标[x,y,z]',
			},
			rotation: {
				type: 'object',
				properties: {
					pitch: {
						type: 'number',
						minimum: -90,
						maximum: 0,
						default: -30,
					},
					yaw: {
						type: 'number',
						minimum: -180,
						maximum: 180,
						default: 0,
					},
				},
			},
			distance: {
				type: 'number',
				default: 500,
				minimum: 10,
				description: '观测距离(米)',
			},
			flyTime: {
				type: 'number',
				default: 1,
				minimum: 0.5,
				maximum: 10,
				description: '飞行时间(秒)',
			},
		},
		required: ['targetPosition'],
	},

	set_camera_mode: {
		description: '设置相机模式',
		parameters: {
			mode: {
				type: 'string',
				enum: ['RTS', 'FPS', 'FREE'],
				description: '相机模式(RTS:实时策略,FPS:第一人称,FREE:自由视角)',
			},
		},
		required: ['mode'],
	},

	set_camera_stop: {
		description: '停止相机的移动、旋转等',
	},

	set_scene_rotate: {
		description: '场景自动环绕观察',
		parameters: {
			targetPosition: {
				type: 'array',
				items: { type: 'number' },
				minItems: 3,
				maxItems: 3,
				description: '目标位置坐标[x,y,z]',
			},
			distance: {
				type: 'number',
				description: '观测距离(米)',
				default: 100,
				minimum: 10,
			},
			flyTime: {
				type: 'number',
				description: '飞行时间(秒)',
				default: 3,
				minimum: 0.5,
				maximum: 10,
			},
			direction: {
				type: 'string',
				enum: ['clockwise', 'anticlockwise'],
				description: '旋转方向: anticlockwise(逆时针), clockwise(顺时针)',
				default: 'clockwise',
			},
			velocity: {
				type: 'number',
				description: '旋转速度(角度/秒)',
				default: 10,
				minimum: 1,
				maximum: 60,
			},
		},
		required: ['targetPosition'],
	},
};
