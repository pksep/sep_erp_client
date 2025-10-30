<template>
  <div v-if="!state.open">
    <button @click="openModal">
      <svg
        width="102"
        height="102"
        viewBox="0 0 102 102"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g filter="url(#filter0_d_23276_135896)">
          <rect
            x="22"
            y="22"
            width="65"
            height="65"
            rx="32.5"
            fill="url(#paint0_linear_23276_135896)"
            shape-rendering="crispEdges"
          />
          <g clip-path="url(#clip0_23276_135896)">
            <path
              d="M54.9989 41.0703C52.4794 41.0711 50.0073 41.7553 47.8459 43.0499C45.6845 44.3446 43.9147 46.2012 42.7251 48.4222C41.5355 50.6431 40.9705 53.1452 41.0904 55.6618C41.2103 58.1784 42.0106 60.6154 43.406 62.7132L41.0703 68.9275L48.8917 67.5132C50.7751 68.4335 52.8419 68.9169 54.9381 68.9273C57.0343 68.9377 59.1058 68.4748 60.9982 67.5731C62.8906 66.6715 64.5551 65.3543 65.8676 63.7198C67.1801 62.0854 68.1067 60.1757 68.5784 58.1333C69.0501 56.0908 69.0548 53.9682 68.592 51.9237C68.1292 49.8792 67.2109 47.9656 65.9055 46.3254C64.6002 44.6852 62.9415 43.3608 61.053 42.4509C59.1646 41.541 57.0951 41.0691 54.9989 41.0703Z"
              fill="white"
              stroke="white"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M47.3214 55.8929C47.9132 55.8929 48.3929 55.4132 48.3929 54.8214C48.3929 54.2297 47.9132 53.75 47.3214 53.75C46.7297 53.75 46.25 54.2297 46.25 54.8214C46.25 55.4132 46.7297 55.8929 47.3214 55.8929Z"
              fill="#77A6FF"
              stroke="#77A6FF"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M54.2824 55.8929C54.8741 55.8929 55.3538 55.4132 55.3538 54.8214C55.3538 54.2297 54.8741 53.75 54.2824 53.75C53.6906 53.75 53.2109 54.2297 53.2109 54.8214C53.2109 55.4132 53.6906 55.8929 54.2824 55.8929Z"
              fill="#77A6FF"
              stroke="#77A6FF"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M61.2511 55.8929C61.8428 55.8929 62.3225 55.4132 62.3225 54.8214C62.3225 54.2297 61.8428 53.75 61.2511 53.75C60.6594 53.75 60.1797 54.2297 60.1797 54.8214C60.1797 55.4132 60.6594 55.8929 61.2511 55.8929Z"
              fill="#77A6FF"
              stroke="#77A6FF"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </g>
        </g>
        <defs>
          <filter
            id="filter0_d_23276_135896"
            x="0"
            y="0"
            width="109"
            height="109"
            filterUnits="userSpaceOnUse"
            color-interpolation-filters="sRGB"
          >
            <feFlood flood-opacity="0" result="BackgroundImageFix" />
            <feColorMatrix
              in="SourceAlpha"
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              result="hardAlpha"
            />
            <feOffset />
            <feGaussianBlur stdDeviation="11" />
            <feComposite in2="hardAlpha" operator="out" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.07 0"
            />
            <feBlend
              mode="normal"
              in2="BackgroundImageFix"
              result="effect1_dropShadow_23276_135896"
            />
            <feBlend
              mode="normal"
              in="SourceGraphic"
              in2="effect1_dropShadow_23276_135896"
              result="shape"
            />
          </filter>
          <linearGradient
            id="paint0_linear_23276_135896"
            x1="55"
            y1="87"
            x2="55"
            y2="25"
            gradientUnits="userSpaceOnUse"
          >
            <stop stop-color="#77A6FF" />
            <stop offset="1" stop-color="#B6CFFF" />
          </linearGradient>
          <clipPath id="clip0_23276_135896">
            <rect
              width="30"
              height="30"
              fill="white"
              transform="translate(40 40)"
            />
          </clipPath>
        </defs>
      </svg>
    </button>
  </div>
  <Teleport to="body">
    <YModal position="center" :open="state.open" @close="closeModal">
      <!-- eslint-disable-next-line vue/html-self-closing-->
      <chat-container
        :user.prop="getUser"
        :base-url.prop="baseUrl"
        class="chat-button__container"
      ></chat-container>
    </YModal>
  </Teleport>
</template>

<script lang="ts" setup>
import { reactive, computed } from 'vue';
import '@pksep/chat-core';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

const state = reactive({
  open: false,
  getAuth: computed(() => authStore.getAuth)
});

const getUser = computed(() => ({
  id: String(state.getAuth?.id),
  nickname: state.getAuth?.tabel || '',
  name: state.getAuth?.login || '',
  avatarUrl: state.getAuth.avatar,
  avatarAlt: 'User GetAuthAlt'
}));

const baseUrl = computed(
  () => import.meta.env.VITE_CHAT_MASTRA_URL ?? 'http://localhost:4111'
);

const openModal = () => {
  state.open = true;
};

const closeModal = () => {
  state.open = false;
};
</script>

<style scoped>
button {
  all: unset;
  cursor: pointer;
  display: inline-block;
  position: fixed;
  right: 0;
  bottom: 0;
  z-index: 4;
}

.chat-button__container {
  --size-right-menu: 404px;
  --size-left-menu: 345px;
  --default-width: 90dvw;
  --default-height: 90dvh;
}

:deep(.modal-yui-kit__modal-content) {
  width: 90vw;
}
</style>
