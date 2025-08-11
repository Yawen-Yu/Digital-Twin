<template>
  <div id="header-bg">
    <h1 class="main-title">数字孪生现代化水库矩阵管理</h1>
    <div class="menu-wrapper">
      <div
        v-for="menu in menuItems"
        :key="menu.id"
        class="menu-container"
        :class="{ active: selectedMenuId === menu.id, pressed: pressedMenuId === menu.id }"
        @click.stop="toggleMenu(menu.id)"
        @mousedown="handleMouseDown(menu.id)"
        @mouseup="handleMouseUp"
        @mouseleave="handleMouseUp">
          <img
          :class="['menu-icon']"
          :src="selectedMenuId === menu.id ? menu.activeImg : menu.defaultImg" />
          <span class="menu-text">
          {{ currentLabel(menu.id) }}
          </span>
      </div>
    </div>
    <img :src="headerBgImage" alt="header" class="header-bg-image" />
  </div>
</template>

<script setup>
import { ref, inject, computed } from "vue";
import { useRouter } from "vue-router";
import headerBgImage from '@/assets/headerMenu/header_bg.png';
import primaryMenuActive from '@/assets/headerMenu/menu_selected.png';
import primaryMenuInactive from '@/assets/headerMenu/menu_default.png';
import primaryMenuInActiveRight from '@/assets/headerMenu/menu_right_default.png';
import primaryMenuActiveRight from '@/assets/headerMenu/menu_right_selected.png';

// 路由映射配置
const ROUTE_MAP = {
  0: "/",
  1: "/si-quan",
  2: "/si-zhi",
  3: "/si-yu",
  4: "/si-guan",
  5: "/login",
};

// 顶部菜单配置
const menuConfig = {
  items: [
    { id: 0, position: 'left', offset: '20px', defaultImg: primaryMenuInactive, activeImg: primaryMenuActive },
    { id: 1, position: 'left', offset: '210px', defaultImg: primaryMenuInactive, activeImg: primaryMenuActive },
    { id: 2, position: 'left', offset: '400px', defaultImg: primaryMenuInactive, activeImg: primaryMenuActive },
    { id: 3, position: 'right', offset: '400px', defaultImg: primaryMenuInActiveRight, activeImg: primaryMenuActiveRight },
    { id: 4, position: 'right', offset: '210px', defaultImg: primaryMenuInActiveRight, activeImg: primaryMenuActiveRight },
    { id: 5, position: 'right', offset: '20px', defaultImg: primaryMenuInActiveRight, activeImg: primaryMenuActiveRight },
  ],
  labels: ['首页', '四全', '四制', '四预', '四管', '登录']
};

const menuItems = menuConfig.items;
const router = useRouter();
const selectedMenuId = inject("selectedMenuId", ref(0));
const pressedMenuId = ref(null);
let debounceTimer = null;

const currentLabel = computed(() => (menuId) => {
  return menuConfig.labels[menuId] || "";
});

const handleMouseDown = (menuId) => {
  pressedMenuId.value = menuId;
};

const handleMouseUp = () => {
  pressedMenuId.value = null;
};

const toggleMenu = async (menuId) => {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
  debounceTimer = setTimeout(async () => {
    if (selectedMenuId.value === menuId) return;
    selectedMenuId.value = menuId;
    if (ROUTE_MAP[menuId]) {
      await router.push(ROUTE_MAP[menuId]);
    }
  }, 100);
};
</script>

<style scoped>
.main-title {
  position: absolute;
  top: 40%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 24px;
  font-weight: 600;
  text-align: center;
  width: 100%;
  margin: 0;
  z-index: 2;
}

.header-bg-image {
  width: 70%;
  display: block;
  position: relative;
  z-index: 1;
  margin: 0 auto;
}

#header-bg {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1;
  width: 100%;
}

.menu-wrapper {
  position: absolute;
  top: 60%;
  left: 0;
  right: 0;
  transform: translateY(-50%);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0 20px;
  z-index: 3;
  gap: 24px;
}

.menu-container:nth-child(3) { 
  margin-right: 15%;
}

.menu-container:nth-child(4) { 
  margin-left: 15%;
}

.menu-container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.1s;
}

.menu-container.pressed {
  transform: scale(0.95);
}

.menu-icon {
  width: 120px;
  height: 24px;
  transition: transform 0.2s;
  display: block;
}

.menu-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 15px;
  font-weight: bold;
  text-align: center;
  white-space: nowrap;
  pointer-events: none;
  z-index: 2;
}
</style>
