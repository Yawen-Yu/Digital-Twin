<template>
	<BasePanel
		:class="[$attrs.class]"
		:style="{
			transform: `scale(${props.panelScale})`,
		}">
		<template #title>组织培训</template>

		<template #Panelcontent>
			<div class="content-placeholder">
				<div class="info-item" v-for="(item, index) in infoItems" :key="index">
					<img
						:src="item.imagePath"
						class="info-image"
						:alt="`示意图-${item.text.substring(0, 4)}`" />
					<div class="info-text">
						{{ item.text.split(":")[0] }}:
						<span class="number-style">{{ item.text.split(":")[1] }}</span>
					</div>
				</div>
				<div
					class="scroll-announcement-container"
					@wheel="handleScroll"
					@mouseenter="
						scrollContent && (scrollContent.style.animationPlayState = 'paused')
					"
					@mouseleave="
						scrollContent &&
							(scrollContent.style.animationPlayState = 'running')
					">
					<div class="scroll-announcement" ref="scrollContent">
						<div
							class="announcement-item"
							v-for="(item, index) in trainingList"
							:key="index"
							@click="openPdf(item.content)">
							{{ item.date }} {{ item.title }}
						</div>
					</div>
				</div>
			</div>
		</template>
	</BasePanel>
	<BaseFileDialog
		v-if="showFileDialog"
		:pdfUrl="currentPdf"
		@close="showFileDialog = false" />
</template>

<script setup>
import { onMounted, onUnmounted, ref } from "vue";
import BasePanel from "@/components/common/basePanel.vue";
import BaseFileDialog from "@/components/common/baseFileDialog.vue";
import trainingPlanIcon from '@/assets/zhi/training-plan.svg';
import completedTaskIcon from '@/assets/zhi/completed-task.svg';
import pendingTaskIcon from '@/assets/zhi/pending-task.svg';
import attendanceRateIcon from '@/assets/zhi/attendance-rate.svg';
import floodEmergency from '@/assets/files/2025-flood-drill-plan.pdf';

defineOptions({
	inheritAttrs: false,
});

const showFileDialog = ref(false);
const currentPdf = ref("");

const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});

const pdfResources = {
  '2025年度防汛应急演练方案': floodEmergency
};

const openPdf = (lawName) => {
  currentPdf.value = pdfResources[lawName];
  showFileDialog.value = true;
};

const infoItems = ref([
  {
    imagePath: trainingPlanIcon,
    text: '培训计划: 8',
  },
  {
    imagePath: completedTaskIcon,
    text: '已开展: 7',
  },
  {
    imagePath: pendingTaskIcon,
    text: '待开展: 1',
  },
  {
    imagePath: attendanceRateIcon,
    text: '出勤率: 100%',
  },
]);

const trainingList = ref([
	{
		content: "2025年度防汛应急演练方案",
		date: "2025-4-23",
		title: "防汛安全培训正式开始",
	},
	{ 
		content: "2025防汛预动员", 
		date: "2025-4-21", 
		title: "防汛安全培训预动员" },
	{
		content: "2025培训组织会议",
		date: "2025-4-20",
		title: "防汛安全培训组织会议",
	},
	{
		content: "2025培训文件下发",
		date: "2025-4-19",
		title: "防汛安全培训指导文件下发",
	},
]);

const scrollContent = ref(null);
let scrollPosition = 0;
let autoScrollEnabled = ref(true);
let scrollTimeout = ref(null);

const startAutoScroll = () => {
	autoScrollEnabled.value = true;
	requestAnimationFrame(animateScroll);
};

const stopAutoScroll = () => {
	autoScrollEnabled.value = false;
};

const animateScroll = () => {
	if (!autoScrollEnabled.value || !scrollContent.value) return;

	const container = scrollContent.value.parentElement;
	const contentHeight = scrollContent.value.scrollHeight;
	const containerHeight = container.clientHeight;
	const maxScroll = contentHeight - containerHeight;

	scrollPosition += 0.02;
	if (scrollPosition > maxScroll) scrollPosition = 0;

	scrollContent.value.style.transform = `translateY(-${scrollPosition}px)`;

	requestAnimationFrame(animateScroll);
};

const handleScroll = (e) => {
	e.preventDefault();
	if (!scrollContent.value) return;

	stopAutoScroll();

	const container = e.currentTarget;
	const contentHeight = scrollContent.value.scrollHeight;
	const containerHeight = container.clientHeight;
	const maxScroll = contentHeight - containerHeight;

	const delta = e.deltaY > 0 ? 15 : -15;
	scrollPosition = Math.max(0, Math.min(maxScroll, scrollPosition + delta));

	scrollContent.value.style.transform = `translateY(-${scrollPosition}px)`;

	clearTimeout(scrollTimeout.value);
	scrollTimeout.value = setTimeout(() => {
		startAutoScroll();
	}, 3000);
};

onMounted(() => {
	startAutoScroll();
});

onUnmounted(() => {
	stopAutoScroll();
});
</script>

<style scoped>
.content-placeholder {
	position: relative;
	height: auto;
	bottom: 260px;
	left: 20px;
	width: 100%;
	box-sizing: border-box;
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	z-index: 1;
}

.info-item {
	display: flex;
	align-items: center;
	height: 40px;
}

.info-image {
	width: 34px;
	height: auto;
	margin-right: 10px;
}

.info-text {
	color: white;
	font-size: 14px;
	display: flex;
	align-items: center;
	gap: 4px;
}

.number-style {
	font-family: "Arial Black", sans-serif;
	background: linear-gradient(45deg, #93a3f3, #55e5f8);
	text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
	transform: skew(-5deg);
	display: inline-block;
	background-clip: text;
	-webkit-background-clip: text;
	color: transparent;
	padding: 0 4px;
	font-size: 18px;
}

.scroll-announcement-container {
	position: absolute;
	top: 80px;
	bottom: 40px;
	left: -10px;
	width: 95%;
	overflow: hidden;
	height: 140px;
	border: 2px solid rgba(255, 255, 255, 0.3);
	border-radius: 10px;
	background: rgba(0, 0, 0, 0.3);
	box-shadow: 0 0 10px rgba(0, 0, 0, 0.5) inset;
}

.scroll-announcement {
	transition: transform 0.3s ease-out;
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.scroll-announcement:hover {
	animation-play-state: paused;
}

.announcement-item {
	font-family: "Arial Black", sans-serif;
	color: #fff;
	padding: 0 4px;
	font-size: 14px;
	border-bottom: 1px solid rgba(255, 255, 255, 0.3);
	margin-bottom: 8px;
}

.announcement-item:last-child {
	border-bottom: none;
	margin-bottom: 0;
}
</style>
