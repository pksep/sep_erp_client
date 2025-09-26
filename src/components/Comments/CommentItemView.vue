<template>
  <div class="comment-item-content">
    <div class="comment-item-header">
      <template v-if="state.comment">
        <YAvatar
          class="comment-item__avatar"
          is-icon
          :url="PATH_TO_FILE_CDN + state.comment.user.image"
          alt="user-image"
        />
        <p class="comment-item-name">{{ state.comment.user.login }}</p>
        <p class="comment-item-time">
          {{ getLocalDate(state.comment.created_at) }}
        </p>
      </template>
      <p v-else>Комментарий отсутствует</p>
      <YButton
        style="padding: 0; min-height: 24px; margin-left: auto"
        size="small"
        type="secondary"
        :data-testid="`${props.dataTestid}-comment-modal-button`"
        @click="state.openModal = true"
      >
        <YIcon name="external-link" color="var(--grey4)" />
      </YButton>
    </div>

    <div
      v-if="state.comment"
      class="comment-item-html"
      v-html="state.comment.content"
    />
  </div>

  <ModalComments
    :entity-id="props.entityId"
    :entity-type="props.entityType"
    :open="state.openModal"
    @unmount-close="closeModal"
    @unmount-add="handleChangeLast"
  />
</template>
<script setup lang="ts">
import { ICommentItemView } from '@/UI/interfaces/interfaces';
import { reactive } from 'vue';
import ModalComments from '@/UI/ModalComments.vue';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { ModelComment } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<ICommentItemView>(), {});
const emit = defineEmits(['update-comment']);

const state = reactive({
  openModal: false,
  comment: props.comment
});

const closeModal = () => {
  state.openModal = false;
};

const handleChangeLast = (comment: ModelComment) => {
  state.comment = comment;
  emit('update-comment', comment);
};
</script>

<style scoped>
.comment-item-content {
  padding: 16px;
  background-color: var(--blue15);
  border-radius: 10px;
}

.comment-item-header {
  display: flex;
  align-items: center;
  gap: 10px;

  & p {
    margin: 0;
  }
}

.comment-item-name {
  font-weight: 700;
  font-size: 16px;
  line-height: 100%;
  color: var(--black3);
}

.comment-item-time {
  font-weight: 400;
  color: var(--grey6);
}

.comment-item-html {
  margin-top: 10px;

  & * {
    margin: 0;
  }
}

.comment-item__avatar {
  --size-avatar: 35px;
  height: 35px;
}
</style>
