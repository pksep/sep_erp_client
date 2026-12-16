<template>
  <TaskDetailLayout
    class="task-modal short-information__modal"
    :class="{
      'task-modal--read-only': props.readOnly,
      'task-modal--dragging-subtask': draggedSubtask !== null
    }"
    :data-save-state="saveStatus"
    :data-testid="props.dataTestid"
    :data-tour-id="modalTourTarget"
    :expanded="state.isExpanded"
    :open="props.open"
    @click.capture="handleTaskFieldClickCapture"
    @compositionend.capture="handleCompositionEnd"
    @compositionstart.capture="isTextComposing = true"
    @focusout.capture="handleAutosaveBlur"
    @keydown="handleTaskEscape"
    @keydown.capture="handleSaveShortcut"
    @keyup.capture="handleTaskFieldClickCapture"
    @unmount-close="handleCancel"
  >
    <template #header>
      <TaskDetailHeader
        :can-share="hasPersistedTask"
        :data-testid="props.dataTestid"
        :disabled="props.readOnly"
        @share="copyTaskLink"
        @toggle-expanded="toggleExpanded"
      >
        <template #number>
          <YTooltip
            v-if="parentTask"
            hint="Родительская задача"
            position="bottom-center"
            size="small"
          >
            <span
              class="task-modal__parent-number"
              data-tour-id="ModalTask-ParentNumber"
              @click.stop="emit('open-parent', parentTask.id)"
            >
              {{ props.prefix ? props.prefix + '-' : '№'
              }}{{ parentTask.taskNumber }}
            </span>
          </YTooltip>
          <span v-if="parentTask" class="task-modal__number-separator">/</span>
          <span
            v-if="hasPersistedTask"
            class="task-modal__number-text"
            data-tour-id="ModalTask-Number"
          >
            {{ props.prefix ? props.prefix + '-' : '№' }}{{ state.taskNumber }}
          </span>
          <span v-else class="task-modal__number-text">{{ draftTitle }}</span>
          <YTooltip hint="Помощь" position="bottom-center" size="small">
            <YButton
              aria-label="Помощь по задаче"
              class="task-modal__header-action"
              type="ghost"
              @click.stop="startThisTour"
            >
              <YIcon
                color="var(--text-brand)"
                height="24"
                name="support"
                width="24"
              />
            </YButton>
          </YTooltip>
        </template>
        <template v-if="hasPersistedTask" #before-share>
          <YTooltip
            v-if="props.showOpenOnBoard"
            hint="Открыть на доске"
            position="bottom-center"
            size="small"
          >
            <YButton
              aria-label="Открыть на доске"
              class="task-modal__header-action"
              type="secondary"
              :data-testid="`${props.dataTestid}-OpenOnBoard`"
              :data-tour-id="
                props.readOnly ? undefined : 'ModalTask-OpenOnBoard'
              "
              :disabled="props.readOnly"
              @click.stop="emit('open-on-board')"
            >
              <YIcon
                color="var(--text-disabled)"
                name="external-link"
                :height="24"
                :width="24"
              />
            </YButton>
          </YTooltip>
          <YTooltip
            v-if="
              canChangeSubtaskColumn &&
              !isArchived &&
              fieldPermissions.canEditAttributes
            "
            hint="Открепить"
            position="bottom-center"
            size="small"
          >
            <YButton
              v-permission-disabled="PROJECTS_PERMISSIONS.update"
              class="task-modal__header-action"
              data-tour-id="ModalTask-Detach"
              type="secondary"
              :data-testid="`${props.dataTestid}-DetachBtn`"
              @click.stop="selectParentTask(null)"
            >
              <YIcon
                color="var(--text-disabled)"
                name="git-pull-request"
                :height="24"
                :width="24"
              />
            </YButton>
          </YTooltip>
        </template>
        <template v-if="hasPersistedTask" #actions>
          <YButton
            v-if="isArchived"
            v-permission-disabled="PROJECTS_PERMISSIONS.update"
            size="small"
            type="outline"
            :data-testid="`${props.dataTestid}-RestoreBtn`"
            :data-tour-id="
              props.readOnly || props.boardArchived
                ? undefined
                : 'ModalTask-Restore'
            "
            :disabled="props.readOnly || props.boardArchived || props.isSaving"
            @click.stop="emit('unmount-restore', props.task!.id)"
          >
            Вернуть из архива
          </YButton>
          <YTooltip v-else hint="В архив" position="bottom-center" size="small">
            <YButton
              v-permission-disabled="PROJECTS_PERMISSIONS.archive"
              class="task-modal__header-action"
              type="secondary"
              :data-testid="`${props.dataTestid}-DeleteBtn`"
              :data-tour-id="props.readOnly ? undefined : 'ModalTask-Archive'"
              :disabled="props.readOnly"
              @click.stop="
                !props.readOnly && emit('unmount-delete', state.taskNumber)
              "
            >
              <YIcon
                color="var(--text-disabled)"
                name="delete-small"
                :height="24"
                :width="24"
              />
            </YButton>
          </YTooltip>
        </template>
      </TaskDetailHeader>
    </template>
    <!-- === Секция 1: Заголовок + атрибуты === -->
    <section
      class="task-modal__section task-modal__attributes"
      :inert="props.readOnly || isArchived || undefined"
    >
      <!-- Наименование задачи -->
      <input
        ref="titleInputRef"
        v-model="state.form.title"
        class="task-modal__title-input"
        data-tour-id="ModalTask-Title"
        maxlength="255"
        placeholder="Наименование задачи"
        :data-testid="`${props.dataTestid}-TitleInput`"
        :readonly="!fieldPermissions.canEditFields"
      />

      <!-- Атрибуты -->
      <div class="task-modal__attr-list">
        <TaskAttributeRow class="task-modal__attr-row">
          <template #label
            ><YIcon
              color="var(--text-secondary)"
              name="project"
              :height="16"
              :width="16"
            />
            <span>Проект</span></template
          >
          <TaskLocationPicker
            v-model:board-id="locationState.boardId"
            v-model:column-id="locationState.columnId"
            v-model:project-id="locationState.projectId"
            :board-disabled="isSubtaskLocation"
            :board-options="locationState.boards"
            :column-options="locationState.columns"
            :data-testid="`${props.dataTestid}-LocationPicker`"
            :disabled="!canChangeLocation && !props.readOnly"
            :is-boards-loading="
              locationState.isProjectsLoading || locationState.isBoardsLoading
            "
            :is-columns-loading="locationState.isColumnsLoading"
            :is-projects-loading="locationState.isProjectsLoading"
            :project-disabled="
              isSubtaskLocation || isCreatingTaskAtFixedLocation
            "
            :project-options="locationState.projects"
            @select-board="handleLocationBoardChange"
            @select-project="handleLocationProjectChange"
          />
        </TaskAttributeRow>

        <TaskAttributeRow
          class="task-modal__attr-row"
          data-tour-id="ModalTask-Entity"
        >
          <template #label
            ><YIcon
              color="var(--text-secondary)"
              name="baseProduct"
              :height="16"
              :width="16"
            />
            <span>Сущность</span></template
          >
          <div class="task-modal__entity">
            <YButton
              class="task-modal__entity-select"
              size="small"
              type="ghost"
              :data-testid="`${props.dataTestid}-EntitySelect`"
              :disabled="
                !state.form.linkedEntity && !fieldPermissions.canEditAttributes
              "
              :title="taskEntityLabel(state.form.linkedEntity)"
              @click="handleEntityClick"
            >
              <YBadges
                disabled
                :choosed="
                  Boolean(state.form.linkedEntity) &&
                  fieldPermissions.canEditAttributes &&
                  !isArchived
                "
                :text="
                  state.form.linkedEntity
                    ? state.form.linkedEntity.name
                    : 'Не выбрана'
                "
                :type="state.form.linkedEntity ? 'blue' : 'default'"
                @remove="openEntityPicker"
              />
            </YButton>
          </div>
        </TaskAttributeRow>

        <div class="task-modal__creator-fields">
          <TaskAttributeRow
            class="task-modal__attr-row"
            data-tour-id="ModalTask-DueDate"
            :inert="!fieldPermissions.canEditAttributes || undefined"
          >
            <template #label
              ><YIcon
                color="var(--text-secondary)"
                name="calendar"
                :height="16"
                :width="16"
              />
              <span>Требуемое время готовности</span></template
            >
            <div
              class="task-modal__due-date task-modal__due-date--with-time"
              @click="handleCalendarOpen"
            >
              <YCalendar
                is-select-time
                :data-testid="`${props.dataTestid}-DueDate`"
                :set-date="state.form.dueDate"
                @change="val => (state.form.dueDate = val)"
              />
            </div>
          </TaskAttributeRow>

          <TaskAttributeRow
            v-if="canChangeParent"
            class="task-modal__attr-row"
            data-tour-id="ModalTask-Parent"
            :inert="!fieldPermissions.canEditAttributes || undefined"
          >
            <template #label
              ><YIcon
                color="var(--text-secondary)"
                name="parent"
                :height="16"
                :width="16"
              />
              <span>Родительская задача</span></template
            >
            <YBaseFilter
              v-model="parentTaskFilterValue"
              class="task-modal__compact-filter task-modal__parent-filter"
              default-option="Не выбрана"
              title=""
              is-posible-to-clear
              is-search
              is-use-anchor
              :data-testid="`${props.dataTestid}-ParentFilter`"
              :options="parentTaskFilterOptions"
              @change="handleParentTaskFilterChange"
              @unmount-open="handleParentTaskFilterOpenChange"
            />
          </TaskAttributeRow>

          <TaskAttributeRow
            class="task-modal__attr-row"
            data-tour-id="ModalTask-Approval"
            :inert="!fieldPermissions.canEditAttributes || undefined"
          >
            <template #label
              ><YIcon
                class="task-modal__status-icon"
                color="var(--text-secondary)"
                name="task-status"
                :height="16"
                :width="16"
              />
              <span>Утверждено в работу</span></template
            >
            <YFilterTag
              class="task-modal__approval-tag"
              title="Не выбран"
              show-clear-button
              :data-testid="`${props.dataTestid}-ApprovalFilter`"
              :icon-name="''"
              :multiply="false"
              :options="approvalOptions"
              :selected-values="
                state.form.approvalStatus ? [state.form.approvalStatus] : []
              "
              @change="vals => (state.form.approvalStatus = vals[0] || '')"
            />
          </TaskAttributeRow>

          <TaskAttributeRow
            class="task-modal__attr-row"
            data-tour-id="ModalTask-Priority"
            :inert="!fieldPermissions.canEditAttributes || undefined"
          >
            <template #label
              ><YIcon
                color="var(--text-secondary)"
                name="task-priority"
                :height="16"
                :width="16"
              />
              <span>Приоритет</span></template
            >
            <TaskPrioritySelect
              v-model="state.form.priority"
              :data-testid="`${props.dataTestid}-PrioritySelect`"
            />
          </TaskAttributeRow>

          <TaskAttributeRow
            class="task-modal__attr-row"
            data-tour-id="ModalTask-Controllers"
            :inert="!fieldPermissions.canEditTaskManagers || undefined"
          >
            <template #label>
              <YIcon
                aria-hidden="true"
                color="var(--text-secondary)"
                name="task-controller"
                :height="16"
                :width="16"
              />
              <span>Контроллер</span>
            </template>
            <BoardUserFilter
              class="task-modal__compact-filter"
              default-option="Выберите контроллера"
              fixed-options
              :data-testid="`${props.dataTestid}-ControllersFilter`"
              :is-posible-to-clear="false"
              :model-value="state.form.controllerIds"
              :options="usersOptions"
              @update:model-value="handleControllersChange"
            />
          </TaskAttributeRow>

          <TaskAttributeRow
            class="task-modal__attr-row"
            data-tour-id="ModalTask-Responsibles"
            :inert="!fieldPermissions.canEditTaskManagers || undefined"
          >
            <template #label>
              <YIcon
                color="var(--text-secondary)"
                name="task-assignees"
                :height="16"
                :width="16"
              />
              <span>Ответственный</span>
            </template>
            <BoardUserFilter
              v-model="state.form.responsibleIds"
              class="task-modal__compact-filter"
              default-option="Не выбран"
              fixed-options
              :data-testid="`${props.dataTestid}-ResponsiblesFilter`"
              :options="usersOptions"
            />
          </TaskAttributeRow>

          <TaskAttributeRow
            class="task-modal__attr-row"
            data-tour-id="ModalTask-Assignees"
            :inert="!fieldPermissions.canEditAssignees || undefined"
          >
            <template #label
              ><YIcon
                color="var(--text-secondary)"
                name="task-assignees"
                :height="16"
                :width="16"
              />
              <span>Исполнители</span></template
            >
            <BoardUserFilter
              v-model="state.form.assigneeIds"
              class="task-modal__compact-filter"
              default-option="Не выбран"
              fixed-options
              :data-testid="`${props.dataTestid}-AssigneesFilter`"
              :options="usersOptions"
            />
          </TaskAttributeRow>

          <TaskAttributeRow
            class="task-modal__attr-row"
            data-tour-id="ModalTask-Tags"
            :inert="!fieldPermissions.canEditAttributes || undefined"
          >
            <template #label
              ><YIcon
                color="var(--text-secondary)"
                name="task-tags"
                :height="16"
                :width="16"
              />
              <span>Теги</span></template
            >
            <TaskTagsSelect
              v-model="state.form.tags"
              semantic-colors
              :data-testid="`${props.dataTestid}-TagsSelect`"
              :options="tagOptions"
            />
          </TaskAttributeRow>

          <TaskAttributeRow
            class="task-modal__attr-row"
            data-tour-id="ModalTask-TimeNorm"
            :inert="!fieldPermissions.canEditAttributes || undefined"
          >
            <template #label>
              <YIcon
                color="var(--text-secondary)"
                name="time"
                :height="16"
                :width="16"
              />
              <span>Норма времени, мин.</span>
            </template>
            <TaskDurationPicker
              v-model="state.form.timeNormMinutes"
              :data-testid="`${props.dataTestid}-TimeNorm`"
              :disabled="
                !props.open || isArchived || !fieldPermissions.canEditAttributes
              "
            />
          </TaskAttributeRow>
        </div>
        <div
          class="task-modal__custom-fields"
          :data-tour-id="
            props.taskAttributeDefinitions.length
              ? 'ModalTask-CustomFields'
              : undefined
          "
          :inert="!canEditCustomAttributes || undefined"
        >
          <TaskAttributeRow
            v-for="definition in props.taskAttributeDefinitions"
            :key="definition.id"
            class="task-modal__attr-row"
          >
            <template #label
              ><span
                v-if="
                  definition.type === 'text' || definition.type === 'number'
                "
                aria-hidden="true"
                class="task-modal__attr-type-icon"
                :class="`task-modal__attr-type-icon--${definition.type}`"
              ></span>
              <YIcon
                v-else
                class="task-modal__status-icon"
                color="var(--text-secondary)"
                name="task-status"
                :height="16"
                :width="16"
              />
              <span>{{ definition.name }}</span></template
            >

            <YFilterTag
              v-if="definition.type === 'boolean'"
              class="task-modal__approval-tag"
              title="Не выбран"
              show-clear-button
              :icon-name="''"
              :multiply="false"
              :options="approvalOptions"
              :selected-values="getBooleanAttributeSelection(definition.id)"
              @change="
                values => setBooleanAttributeValue(definition.id, values)
              "
            />
            <BoardUserFilter
              v-else-if="definition.type === 'participants'"
              class="task-modal__compact-filter"
              default-option="Не выбран"
              fixed-options
              :model-value="getParticipantAttributeValue(definition.id)"
              :options="usersOptions"
              @update:model-value="
                value => setCustomAttributeValue(definition.id, value)
              "
            />
            <div
              v-else-if="definition.type === 'date'"
              class="task-modal__due-date"
              @click="handleCalendarOpen"
            >
              <YCalendar
                :set-date="getDateAttributeValue(definition.id)"
                @change="value => setCustomAttributeValue(definition.id, value)"
              />
            </div>
            <YInput
              v-else-if="definition.type === 'text'"
              class="secondary task-modal__custom-input"
              maxlength="5000"
              placeholder="Введите значение"
              hide-clear-button
              :model-value="getTextAttributeValue(definition.id)"
              @update:model-value="
                value => setCustomAttributeValue(definition.id, value)
              "
            />
            <YInputNumber
              v-else
              class="secondary task-modal__custom-number"
              :min="Number.NEGATIVE_INFINITY"
              :model-value="getNumberAttributeValue(definition.id)"
              @update:model-value="
                value => setNumberAttributeValue(definition.id, value)
              "
            />
          </TaskAttributeRow>
        </div>
        <div
          class="task-modal__divider task-modal__attributes-divider"
          role="separator"
        />
        <div class="task-modal__executor-heading">Для исполнителя</div>
        <TaskAttributeRow
          class="task-modal__attr-row"
          data-tour-id="ModalTask-StartDate"
          :inert="!fieldPermissions.canEditStartDate || undefined"
        >
          <template #label
            ><YIcon
              color="var(--text-secondary)"
              name="calendar"
              :height="16"
              :width="16"
            />
            <span>Дата начала работ</span></template
          >
          <div
            class="task-modal__due-date task-modal__due-date--with-time"
            @click="handleCalendarOpen"
          >
            <YCalendar
              is-select-time
              :data-testid="`${props.dataTestid}-StartDate`"
              :set-date="state.form.startDate"
              @change="val => (state.form.startDate = val)"
            />
          </div>
        </TaskAttributeRow>
      </div>
    </section>
    <!-- === Секция 2: Описание (tiptap) === -->
    <section class="task-modal__section task-modal__description">
      <TiptapEditor
        data-tour-id="ModalTask-Description"
        placeholder="Описание задачи"
        media-slider
        mentions-enabled
        resizable-images
        :data-testid="`${props.dataTestid}-Description`"
        :editable="!isArchived && fieldPermissions.canEditDescription"
        :emit-model-sync="false"
        :max-paste-length="TASK_DESCRIPTION_MAX_LENGTH"
        :mention-participants="mentionParticipants"
        :model-value="state.form.description"
        :upload-fn="uploadTaskContentFile"
        @paste-rejected="showWarning"
        @update:model-value="handleDescriptionUpdate"
        @uploading-change="handleContentUploading"
      />
    </section>
    <!-- === Секция 2.5: Подзадачи === -->
    <section
      v-if="props.task && !props.task.parentTaskId"
      class="task-modal__section task-modal__subtasks"
      data-tour-id="ModalTask-Subtasks"
    >
      <div class="task-modal__subtasks-header">
        <div class="task-modal__subtasks-title-group">
          <span class="task-modal__subtasks-title">Подзадачи</span>
          <span v-if="subtasks.length" class="task-modal__subtasks-count"
            >({{ subtasks.length }})</span
          >
        </div>
        <YButton
          v-if="canCreateSubtasks && !isArchived"
          v-permission-disabled="PROJECTS_PERMISSIONS.create"
          class="task-modal__add-subtask-btn"
          size="small"
          type="primary"
          :data-testid="`${props.dataTestid}-AddSubtaskBtn`"
          :data-tour-id="props.readOnly ? undefined : 'ModalTask-AddSubtask'"
          :disabled="props.readOnly"
          @click="handleAddSubtask"
        >
          <template v-slot:left-icon>
            <YIcon name="plus" :height="14" :width="14" />
          </template>
          Добавить подзадачу
        </YButton>
      </div>

      <!-- Список подзадач -->
      <div
        v-if="subtasks.length"
        ref="subtaskList"
        class="task-modal__subtasks-list"
      >
        <div
          v-for="group in groupedSubtasks"
          :key="group.key"
          class="task-modal__subtasks-group"
          :class="{
            'task-modal__subtasks-group--dragging': draggedSubtask,
            'task-modal__subtasks-group--target':
              dropColumnId !== null && dropColumnId === group.columnId
          }"
          :data-subtask-column="group.columnId"
          :data-testid="`${props.dataTestid}-Subtasks-${group.key}`"
        >
          <div class="task-modal__subtasks-group-header">
            <span class="task-modal__subtasks-group-title">
              {{ group.title }}
            </span>
            <span class="task-modal__subtasks-group-count">
              ({{ group.tasks.length }})
            </span>
          </div>

          <div class="task-modal__subtasks-group-list">
            <div
              v-for="sub in group.tasks"
              :key="sub.id"
              class="task-modal__subtask-row"
              :class="{
                'task-modal__subtask-row--picked': draggedSubtask?.id === sub.id
              }"
              @pointerdown="startSubtaskDrag($event, sub)"
            >
              <span
                v-if="canDragSubtask(sub)"
                class="task-modal__subtask-handle"
                title="Перетащить подзадачу в другую колонку"
                :data-testid="`${props.dataTestid}-Subtask-${sub.id}-Drag`"
              >
                <YIcon name="move" :height="16" :width="16" />
              </span>
              <!-- Клик по номеру/названию → открыть подзадачу -->
              <div
                class="task-modal__subtask-info"
                @click="emit('open-subtask', sub.id)"
              >
                <span class="task-modal__subtask-number"
                  >{{ props.prefix ? props.prefix + '-' : '#'
                  }}{{ sub.taskNumber }}</span
                >
                <span class="task-modal__subtask-name">{{ sub.title }}</span>
              </div>

              <!-- Inline-контролы -->
              <div
                class="task-modal__subtask-controls"
                :inert="
                  props.readOnly || isArchived || sub.isArchived || undefined
                "
                @click.stop
                @pointerdown.stop
              >
                <!-- Приоритет -->
                <div
                  class="task-modal__subtask-ctrl"
                  :inert="
                    !getTaskFieldPermissions(
                      sub,
                      projectsStore.currentBoardUserId,
                      taskPermissions
                    ).canEditAttributes || undefined
                  "
                >
                  <TaskPrioritySelect
                    v-permission-disabled="PROJECTS_PERMISSIONS.update"
                    :model-value="sub.priority"
                    :placeholder="sub.priority ? '' : '—'"
                    @update:model-value="
                      val => emit('update-subtask', sub.id, 'priority', val)
                    "
                  />
                </div>

                <!-- Теги -->
                <div
                  v-if="sub.tags.length"
                  class="task-modal__subtask-ctrl"
                  :inert="
                    !getTaskFieldPermissions(
                      sub,
                      projectsStore.currentBoardUserId,
                      taskPermissions
                    ).canEditAttributes || undefined
                  "
                >
                  <TaskTagsSelect
                    v-permission-disabled="PROJECTS_PERMISSIONS.update"
                    fixed-dropdown
                    semantic-colors
                    :model-value="sub.tags"
                    :options="tagOptions"
                    @update:model-value="
                      val => emit('update-subtask', sub.id, 'tags', val)
                    "
                  />
                </div>

                <!-- Дата -->
                <div
                  v-if="sub.dueDate"
                  class="task-modal__subtask-ctrl"
                  :inert="
                    !getTaskFieldPermissions(
                      sub,
                      projectsStore.currentBoardUserId,
                      taskPermissions
                    ).canEditDueDate || undefined
                  "
                  @click="handleCalendarOpen"
                >
                  <YCalendar
                    is-small
                    :set-date="sub.dueDate"
                    @change="
                      val => emit('update-subtask', sub.id, 'dueDate', val)
                    "
                  />
                </div>

                <YBadges
                  class="task-modal__subtask-column-badge"
                  type="blue"
                  disabled
                  :data-testid="`${props.dataTestid}-Subtask-${sub.id}-Column-Badge`"
                  :text="getSubtaskColumnTitle(sub.columnId)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <!-- === Секция 3: Комментарии (вертикальный режим) === -->
    <section
      v-show="!state.isExpanded"
      class="task-modal__section task-modal__comments-section"
    >
      <div
        ref="compactCommentsTarget"
        class="task-modal__comments-target"
      ></div>
    </section>
    <template #right
      ><div
        ref="expandedCommentsTarget"
        class="task-modal__comments-target"
      ></div
    ></template>
    <template #portals
      ><Teleport
        v-if="props.open && activeCommentsTarget && !props.readOnly"
        :to="activeCommentsTarget"
      >
        <TaskComments
          :key="props.task?.id ?? 'draft'"
          :board-id="props.boardId"
          :data-testid="
            state.isExpanded
              ? `${props.dataTestid}-CommentsExpanded`
              : `${props.dataTestid}-Comments`
          "
          :mention-participants="mentionParticipants"
          :project-id="props.projectId"
          :read-only="isArchived"
          :scroll-container-selector="
            state.isExpanded ? undefined : '.task-modal'
          "
          :tags="props.tagOptions"
          :task-id="props.task?.id"
          :users="props.users"
        /> </Teleport
    ></template>
    <template v-if="!props.task" #bottom>
      <div class="task-modal__bottom-buttons">
        <YButton
          data-tour-id="ModalTask-Cancel"
          type="outline"
          :data-testid="`${props.dataTestid}-CancelBtn`"
          :disabled="props.isSaving"
          @click="handleCancel"
        >
          Отмена
        </YButton>
        <YButton
          v-permission-disabled="taskSavePermission"
          data-tour-id="ModalTask-Create"
          :aria-busy="props.isSaving || isTaskContentUploading"
          :data-testid="`${props.dataTestid}-SaveBtn`"
          :disabled="
            props.isSaving ||
            isTaskContentUploading ||
            !state.form.title.trim() ||
            !state.form.startDate ||
            !state.form.dueDate
          "
          @click="handleSave"
        >
          Создать
        </YButton>
      </div>
    </template>
  </TaskDetailLayout>

  <ModalBaseProductNew
    v-if="entityPickerOpen"
    open
    :data-testid="`${props.dataTestid}-EntityPicker`"
    :is-show-detal="true"
    :list="[]"
    :select-is-many="false"
    @close="entityPickerOpen = false"
    @unmount="selectEntity"
  />
  <!-- Изделие и сборка загружают данные при переходе open из false в true после монтирования. -->
  <ModalProduct
    v-if="entityInfo?.type === 'product'"
    :id="entityInfo.id"
    :open="entityInfoOpen"
    @unmount-close="entityInfo = null"
    @vue:mounted="entityInfoOpen = true"
  />
  <ModalCbed
    v-if="entityInfo?.type === 'cbed'"
    :id="entityInfo.id"
    :open="entityInfoOpen"
    @unmount-close="entityInfo = null"
    @vue:mounted="entityInfoOpen = true"
  />
  <ModalDetal
    v-if="entityInfo?.type === 'detal'"
    :id="entityInfo.id"
    open
    @unmount-close="entityInfo = null"
  />
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { usePageTitle } from '@/extensions/use-page-title';
import type { TourStep } from '@/stores/onboarding';
import { modalTaskTour } from './modal-task.tour';
import { TASK_DESCRIPTION_MAX_LENGTH } from './utils/task-description';
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onBeforeUnmount,
  reactive,
  ref,
  useId,
  watch
} from 'vue';
import { useRoute } from 'vue-router';
import TaskDetailLayout from './TaskDetailLayout.vue';
import TaskDetailHeader from './TaskDetailHeader.vue';
import TaskAttributeRow from './TaskAttributeRow.vue';
import TiptapEditor from '@/components/TiptapEditor/TiptapEditor.vue';
import TaskComments from '@/views/TaskBoard/TaskComments.vue';
import TaskPrioritySelect from '@/views/TaskBoard/TaskPrioritySelect.vue';
import TaskDurationPicker from './TaskDurationPicker.vue';
import TaskTagsSelect from '@/views/TaskBoard/TaskTagsSelect.vue';
import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';
import TaskLocationPicker from '@/views/TaskBoard/TaskLocationPicker.vue';
import type { TagOption } from '@/views/TaskBoard/TaskTagsSelect.vue';
import type { ITask } from '@/views/TaskBoard/TaskCard.vue';
import { handleTaskCalendarOpen as handleCalendarOpen } from './utils/task-calendar-position';
import { handleTaskFieldClickCapture } from './utils/task-field-popovers';
import { useTaskBoardStore, type ITaskBoardColumn } from '@/stores/task-board';
import type {
  ITaskAutosaveOperation,
  ITaskSyncSnapshot,
  ITaskFormPatch,
  TTaskSaveStatus
} from './interface/task-autosave';
import {
  useTaskBoardProjectsStore,
  type IBoardUserOption
} from '@/stores/task-board-projects';
import { mapProjectMentionParticipants } from './utils/project-mentions';
import type { IEditorMentionParticipant } from '@/components/TiptapEditor/interface/editor-mentions';
import { useBoardNotifications } from '@/views/TaskBoard/composables/useBoardNotifications';
import useBoardApi, { extractBoardApiError } from '@/api/board';
import type {
  ITaskLocation,
  ITaskLocationOption,
  ITaskLocationProject
} from '@/views/TaskBoard/interface/task-location';
import type {
  ISubtaskGroup,
  ITaskModalLocationContext,
  ITaskReadOnlyContext,
  ITaskParentOption
} from '@/views/TaskBoard/interface/task-modal';
import {
  deleteTaskDraft,
  ITaskDraftContext,
  loadTaskDraft,
  saveTaskDraft
} from '@/views/TaskBoard/composables/useTaskDrafts';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { usePermissionsStore } from '@/stores/permissions';
import { useTaskPointerDrag } from './composables/useTaskPointerDrag';
import { getTaskFieldPermissions } from './utils/task-field-permissions';
import {
  canCreateProjectTask,
  canMoveProjectTask,
  getProjectTaskRoles,
  getTaskPermissionsForBoard
} from './utils/project-task-permissions';
import type { IProjectTaskPermissions } from './interface/project-task-permissions';
import type {
  ITaskAttributeDefinition,
  TTaskAttributeValue,
  TTaskAttributeValues
} from '@/views/TaskBoard/interface/task-attribute';
import type { ITaskEntity } from './interface/task-entity';
import { normalizeTaskEntity, taskEntityLabel } from './utils/task-entity';

// Таблицы продукции загружаются только при открытии существующего окна выбора.
const ModalBaseProductNew = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalBaseProductNew.vue')
);

const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);

defineOptions({ name: 'ModalTask' });

const TASK_MODAL_EXPANDED_STORAGE_KEY = 'task-board-task-modal-expanded';

const readExpandedPreference = (): boolean => {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    return (
      window.localStorage.getItem(TASK_MODAL_EXPANDED_STORAGE_KEY) === 'true'
    );
  } catch {
    return false;
  }
};

const writeExpandedPreference = (value: boolean): void => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(TASK_MODAL_EXPANDED_STORAGE_KEY, String(value));
  } catch {
    // Режим продолжает работать в текущей сессии, даже если storage недоступен.
  }
};

export interface IModalTaskProps {
  /** Штатная карточка без редактирования и запросов к закрытым каталогам. */
  readOnly?: boolean;
  readOnlyContext?: ITaskReadOnlyContext;
  showOpenOnBoard?: boolean;
  boardArchived?: boolean;
  open: boolean;
  isSaving?: boolean;
  prefix?: string;
  dataTestid?: string;
  columnId?: number | null;
  projectId?: number | null;
  boardId?: number | null;
  /** Подстановка расположения без блокировки выбора, задаваемая вызывающим экраном. */
  initialLocation?: ITaskModalLocationContext | null;
  /** Исполнители новой задачи, явно заданные экраном открытия. */
  initialAssigneeIds?: string[];
  /** Фильтр проектов по Board ID участника: undefined — все доступные, null — ни одного. */
  projectMemberId?: string | null;
  draftKind?: 'task' | 'subtask';
  draftParentTaskId?: number | null;
  tagOptions?: TagOption[];
  users?: IBoardUserOption[];
  columns?: ITaskBoardColumn[];
  taskAttributeDefinitions?: ITaskAttributeDefinition[];
  taskPermissions?: IProjectTaskPermissions | null;
  /** Все задачи проекта — для поиска подзадач */
  allTasks?: ITask[];
  task?: {
    linkedEntity?: ITaskEntity | null;
    createdById?: number;
    controllerIds?: string[];
    responsibleIds?: string[];
    timeNormMinutes?: number | null;
    isArchived?: boolean;
    id: number;
    taskNumber: number;
    title: string;
    description: string;
    assigneeIds: string[];
    priority: string;
    tags: string[];
    dueDate: Date | null;
    startDate: Date | null;
    customAttributeValues: TTaskAttributeValues;
    approvalStatus: string;
    columnId: number | null;
    parentTaskId?: number | null;
  } | null;
}

const props = withDefaults(defineProps<IModalTaskProps>(), {
  readOnly: false,
  boardArchived: false,
  dataTestid: 'ModalTask',
  isSaving: false,
  columnId: null,
  projectId: null,
  boardId: null,
  initialLocation: null,
  draftKind: 'task',
  draftParentTaskId: null,
  prefix: '',
  tagOptions: () => [],
  users: () => [],
  columns: () => [],
  taskAttributeDefinitions: () => [],
  taskPermissions: null,
  allTasks: () => [],
  task: null
});

export interface ITaskSavePayload {
  linkedEntity: ITaskEntity | null;
  title: string;
  description: string;
  descriptionChanged: boolean;
  columnId: number | null;
  parentTaskId?: number | null;
  controllerIds?: string[];
  responsibleIds?: string[];
  timeNormMinutes?: number | null;
  assigneeIds: string[];
  priority: string;
  tags: string[];
  dueDate: Date | null;
  startDate: Date;
  customAttributeValues: TTaskAttributeValues;
  approvalStatus: string;
  taskNumber: number;
  location: ITaskLocation;
  locationFallbackUsed: boolean;
}

const emit = defineEmits<{
  (e: 'open-on-board'): void;
  (e: 'location-saved', taskId: number, columnId: number): void;
  (e: 'unmount-close'): void;
  (e: 'unmount-delete', taskNumber: number): void;
  (e: 'unmount-restore', taskId: number): void;
  (e: 'open-subtask', taskId: number): void;
  (e: 'open-parent', taskId: number): void;
  (e: 'create-subtask', parentTaskId: number): void;
  (e: 'change-parent', taskId: number, parentTaskId: number | null): void;
  (e: 'update-subtask', taskId: number, field: string, value: unknown): void;
  (e: 'unmount-save', payload: ITaskSavePayload): void;
}>();

const generateTaskNumber = () => Math.floor(1000 + Math.random() * 9000);

const usersOptions = computed(() => props.users);
const boardApi = useBoardApi();
const projectsStore = useTaskBoardProjectsStore();
const locationProjectPermissions = ref(
  new Map<number, IProjectTaskPermissions | null>()
);

/** Читает политику указанного проекта, в том числе после выбора другой доски. */
function permissionsForProject(
  projectId: number
): IProjectTaskPermissions | null {
  if (locationProjectPermissions.value.has(projectId))
    return locationProjectPermissions.value.get(projectId) ?? null;

  return (
    projectsStore.projects?.find(project => project.id === projectId)
      ?.taskPermissions ??
    (Number(props.projectId || route.params.id) === projectId
      ? props.taskPermissions
      : null)
  );
}

const taskPermissions = computed(() =>
  getTaskPermissionsForBoard(
    permissionsForProject(Number(props.projectId || route.params.id)),
    props.boardId ?? Number(route.query.board)
  )
);
const currentRoles = computed(() =>
  getProjectTaskRoles(props.task, projectsStore.currentBoardUserId)
);
/** Не допускает пустой список и использует штатное сохранение атрибутов. */
const handleControllersChange = (ids: string[]): void => {
  if (!ids.length) {
    showWarning('У задачи должен быть хотя бы один контроллер');
    return;
  }
  state.form.controllerIds = [...ids];
};

const fieldPermissions = computed(() =>
  getTaskFieldPermissions(
    props.task,
    projectsStore.currentBoardUserId,
    taskPermissions.value,
    props.readOnly
  )
);
const canEditCustomAttributes = computed(
  (): boolean => fieldPermissions.value.canEditAttributes
);

const hasPersistedTask = computed(() => Boolean(props.task?.id));
const isArchived = computed(
  (): boolean => props.boardArchived || Boolean(props.task?.isArchived)
);
/** Право сохранения зависит от режима создания или редактирования задачи. */
const taskSavePermission = computed(() =>
  hasPersistedTask.value
    ? PROJECTS_PERMISSIONS.update
    : PROJECTS_PERMISSIONS.create
);
const canChangeSubtaskColumn = computed(
  () => Boolean(props.task?.id) && Boolean(props.task?.parentTaskId)
);
/** Определяет создание задачи из уже выбранной колонки доски. */
const isCreatingTaskAtFixedLocation = computed(
  () =>
    props.draftKind === 'task' &&
    !hasPersistedTask.value &&
    Boolean(props.projectId) &&
    Boolean(props.boardId)
);

/** Определяет создание подзадачи с расположением, унаследованным от родителя. */
const isCreatingSubtaskAtFixedLocation = computed(
  () => props.draftKind === 'subtask' && !hasPersistedTask.value
);

/** Подзадача остаётся в проекте и на доске родителя. */
const isSubtaskLocation = computed(
  (): boolean =>
    canChangeSubtaskColumn.value || isCreatingSubtaskAtFixedLocation.value
);
const canChangeLocation = computed(
  () =>
    !props.readOnly &&
    ((props.draftKind === 'task' && !props.task?.parentTaskId) ||
      canChangeSubtaskColumn.value) &&
    (!props.task?.id ||
      (props.task.columnId != null &&
        canMoveProjectTask(
          taskPermissions.value,
          currentRoles.value,
          'moveFromColumnIds',
          props.task.columnId
        )))
);
const canCreateSubtasks = computed(
  () =>
    Boolean(props.task?.id) &&
    !props.task?.parentTaskId &&
    props.task?.columnId != null &&
    canCreateProjectTask(
      taskPermissions.value,
      projectsStore.currentBoardUserId,
      props.task.columnId
    )
);
const draftTitle = computed(() =>
  props.draftKind === 'subtask' ? 'Создание Подзадачи' : 'Создание Задачи'
);

const approvalOptions = computed(() => [
  { value: 'yes', label: 'Да', type: 'green' },
  { value: 'no', label: 'Нет', type: 'red' }
]);

/** Возвращает начало текущего локального дня для системных дат новой задачи. */
const createDefaultTaskDate = (): Date => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);

  return date;
};

/** Записывает одно динамическое значение без замены остальных атрибутов. */
const setCustomAttributeValue = (
  attributeId: string,
  value: TTaskAttributeValue
): void => {
  if (!canEditCustomAttributes.value || isArchived.value) return;

  state.form.customAttributeValues[attributeId] = value;
};

/** Возвращает выбор булевого атрибута в формате фильтра Да/Нет. */
const getBooleanAttributeSelection = (attributeId: string): string[] => {
  const value = state.form.customAttributeValues[attributeId];
  if (value === true) return ['yes'];
  if (value === false) return ['no'];

  return [];
};

/** Преобразует выбор Да/Нет в булево значение динамического атрибута. */
const setBooleanAttributeValue = (
  attributeId: string,
  values: string[]
): void => {
  setCustomAttributeValue(
    attributeId,
    values[0] === 'yes' ? true : values[0] === 'no' ? false : null
  );
};

/** Возвращает ID участников как строки для штатного фильтра пользователей. */
const getParticipantAttributeValue = (attributeId: string): string[] => {
  const value = state.form.customAttributeValues[attributeId];

  return Array.isArray(value) ? value.map(String) : [];
};

/** Возвращает дату динамического атрибута для календаря. */
const getDateAttributeValue = (attributeId: string): Date | null => {
  const value = state.form.customAttributeValues[attributeId];
  if (!value || Array.isArray(value) || typeof value === 'boolean') return null;
  const date = value instanceof Date ? value : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

/** Возвращает текстовое значение динамического атрибута. */
const getTextAttributeValue = (attributeId: string): string => {
  const value = state.form.customAttributeValues[attributeId];

  return typeof value === 'string' ? value : '';
};

/** Возвращает числовое значение атрибута для стандартного числового поля. */
const getNumberAttributeValue = (attributeId: string): number => {
  const value = state.form.customAttributeValues[attributeId];

  return typeof value === 'number' ? value : 0;
};

/** Нормализует ввод числового атрибута, сохраняя пустое поле как null. */
const setNumberAttributeValue = (
  attributeId: string,
  value: string | number
): void => {
  const normalizedValue = String(value).trim().replace(',', '.');
  if (!normalizedValue) {
    setCustomAttributeValue(attributeId, null);
    return;
  }

  const numericValue = Number(normalizedValue);
  if (Number.isFinite(numericValue)) {
    setCustomAttributeValue(attributeId, numericValue);
  }
};

const tagOptions = computed(() => props.tagOptions);
const route = useRoute();
const { showError, showSuccess, showWarning } = useBoardNotifications();
const isTaskContentUploading = ref(false);

/**
 * Загружает файл описания напрямую в MinIO и возвращает постоянный публичный URL.
 */
const uploadTaskContentFile = async (file: File): Promise<string> => {
  if (props.readOnly) throw new Error('Задача доступна только для просмотра');
  try {
    // Board API выдаёт одноразовый адрес именно для бакета текущего сервиса.
    const ticket = await boardApi.createTaskContentUpload({
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      size: file.size
    });

    if (!ticket.ok || !ticket.data?.presignedUrl || !ticket.data?.publicUrl) {
      throw new Error(
        extractBoardApiError(
          ticket.data,
          `Не удалось подготовить загрузку файла «${file.name}»`
        )
      );
    }

    // Файл идёт из браузера сразу в MinIO, не проходя через board-сервер.
    const uploadResponse = await fetch(ticket.data.presignedUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': file.type || 'application/octet-stream'
      },
      body: file
    });

    if (!uploadResponse.ok) {
      throw new Error(`Не удалось загрузить файл «${file.name}» в хранилище`);
    }

    return ticket.data.publicUrl;
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : `Не удалось загрузить файл «${file.name}»`;
    showError(message);
    throw error;
  }
};

const DRAFT_SAVE_DEBOUNCE_MS = 800;

let draftSaveTimer: ReturnType<typeof setTimeout> | null = null;
let isHydratingDraft = false;
let isDescriptionChangedByUser = false;
const autosaveStore = useTaskBoardStore();
const saveStatus = ref<TTaskSaveStatus>('saved');
const saveError = ref('');
const isClosing = ref(false);
const isTextComposing = ref(false);
let autosaveTimer: ReturnType<typeof setTimeout> | null = null;
let autosaveInFlight: ITaskAutosaveOperation | null = null;

const state = reactive({
  isExpanded: readExpandedPreference(),
  isParentTasksLoading: false,
  taskNumber: generateTaskNumber(),
  form: {
    linkedEntity: null as ITaskEntity | null,
    title: '',
    description: '',
    controllerIds: [] as string[],
    responsibleIds: [] as string[],
    timeNormMinutes: null as number | null,
    assigneeIds: [] as string[],
    dueDate: createDefaultTaskDate() as Date | null,
    startDate: createDefaultTaskDate() as Date | null,
    customAttributeValues: {} as TTaskAttributeValues,
    approvalStatus: '' as string,
    priority: '' as string,
    tags: [] as string[]
  }
});

usePageTitle(() =>
  props.open ? state.form.title || props.task?.title || 'Новая задача' : null
);

const entityPickerOpen = ref(false);
const entityInfo = ref<ITaskEntity | null>(null);
const entityInfoOpen = ref(false);

/** Открывает штатную базу продукции при разрешении менять атрибуты активной задачи. */
const openEntityPicker = (): void => {
  if (
    !fieldPermissions.value.canEditAttributes ||
    isArchived.value ||
    !props.open
  )
    return;

  // Текущая связь сохраняется, пока пользователь не подтвердит замену.
  entityInfo.value = null;
  entityInfoOpen.value = false;
  entityPickerOpen.value = true;
};

/** Показывает краткую информацию выбранной сущности либо выбор для пустого поля. */
const handleEntityClick = (event?: MouseEvent): void => {
  // Клик по штатному крестику уже открыл замену через событие remove.
  if (
    event &&
    event.target instanceof Element &&
    event.target.closest('.close-icon')
  )
    return;
  if (!props.open) return;
  if (!state.form.linkedEntity) {
    openEntityPicker();
    return;
  }

  entityPickerOpen.value = false;
  entityInfoOpen.value = false;
  entityInfo.value = { ...state.form.linkedEntity };
};

/** Сохраняет одну выбранную ссылку, не затрагивая состав изделия или сборки. */
const selectEntity = (items: unknown[]): void => {
  if (
    !fieldPermissions.value.canEditAttributes ||
    isArchived.value ||
    !props.open
  )
    return;
  if (!Array.isArray(items) || items.length !== 1) return;
  const selected = normalizeTaskEntity(items[0]);
  if (!selected) return;

  state.form.linkedEntity = selected;
  entityPickerOpen.value = false;
};
const titleInputRef = ref<HTMLInputElement | null>(null);
const compactCommentsTarget = ref<HTMLElement | null>(null);
const expandedCommentsTarget = ref<HTMLElement | null>(null);
const parentTaskCandidates = ref<ITaskParentOption[]>([]);
const loadedParentTask = ref<ITaskParentOption | null>(null);
const parentTaskFilterValue = ref('');
let parentTaskRequestId = 0;

/** Оставляет только значения полей, которые ещё настроены в текущем проекте. */
const selectConfiguredCustomAttributeValues = (
  values: TTaskAttributeValues
): TTaskAttributeValues => {
  const configuredIds = new Set(
    props.taskAttributeDefinitions.map(definition => definition.id)
  );

  return Object.fromEntries(
    Object.entries(values || {}).filter(([id]) => configuredIds.has(id))
  );
};

watch(
  () => props.task?.parentTaskId,
  parentTaskId => {
    // Фильтр отражает подтверждённую сервером связь, а не промежуточный выбор.
    parentTaskFilterValue.value = parentTaskId ? String(parentTaskId) : '';
  },
  { immediate: true }
);

/** Приводит дату задачи к стабильному значению для сравнения серверных снимков. */
const normalizeTaskSyncDate = (value: Date | null): string | null => {
  // Некорректная дата сравнивается как исходная строка и не ломает синхронизацию формы.
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString();
};

/** Создаёт независимый снимок серверных полей, отображаемых в форме задачи. */
const createTaskSyncSnapshot = (
  task: IModalTaskProps['task']
): ITaskSyncSnapshot | null => {
  // Null явно отделяет создание новой задачи от редактирования существующей.
  if (!task) return null;
  return {
    id: task.id,
    linkedEntity: normalizeTaskEntity(task.linkedEntity),
    taskNumber: task.taskNumber,
    title: task.title,
    description: task.description,
    controllerIds: [...(task.controllerIds ?? [String(task.createdById)])],
    responsibleIds: [...(task.responsibleIds ?? [])],
    timeNormMinutes: task.timeNormMinutes ?? null,
    assigneeIds: [...task.assigneeIds],
    dueDate: normalizeTaskSyncDate(task.dueDate),
    startDate: normalizeTaskSyncDate(task.startDate),
    customAttributeValues: selectConfiguredCustomAttributeValues(
      task.customAttributeValues
    ),
    approvalStatus: task.approvalStatus,
    priority: task.priority,
    tags: [...task.tags],
    columnId: task.columnId,
    updatedAt: (
      task as NonNullable<IModalTaskProps['task']> & { updatedAt?: string }
    ).updatedAt
  };
};

/** Сравнивает выбранные значения с учётом их порядка в текущей форме. */
const areTaskSyncArraysEqual = (left: string[], right: string[]): boolean => {
  // Быстрая проверка длины исключает создание дополнительных коллекций.
  return (
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  );
};

let lastSyncedTaskSnapshot = createTaskSyncSnapshot(props.task);

watch(
  () => projectsStore.currentBoardUserId,
  userId => {
    if (props.open && !props.task && userId && !state.form.controllerIds.length)
      state.form.controllerIds = [userId];
  }
);

/** Возвращает контейнер комментариев для текущего режима без пересоздания раздела. */
const activeCommentsTarget = computed(() =>
  state.isExpanded ? expandedCommentsTarget.value : compactCommentsTarget.value
);

/** Устанавливает курсор в конец заголовка только при создании задачи. */
const focusCreateTaskTitle = async (): Promise<void> => {
  if (!props.open || props.task) return;

  await nextTick();
  if (!props.open || props.task || !titleInputRef.value) return;

  titleInputRef.value.focus({ preventScroll: true });
  const cursorPosition = titleInputRef.value.value.length;
  titleInputRef.value.setSelectionRange(cursorPosition, cursorPosition);
};

/**
 * Обновляет описание и отмечает только пользовательское изменение редактора.
 */
const handleDescriptionUpdate = (value: string): void => {
  if (props.readOnly) return;
  // Синхронизируем форму для черновика и последующего сохранения.
  state.form.description = value;

  if (!isHydratingDraft) {
    // Программное восстановление задачи или черновика не считается правкой.
    isDescriptionChangedByUser = true;
  }
};

const locationState = reactive({
  projectId: '',
  boardId: '',
  columnId: '',
  projects: [] as ITaskLocationOption[],
  boards: [] as ITaskLocationOption[],
  columns: [] as ITaskLocationOption[],
  isProjectsLoading: false,
  isBoardsLoading: false,
  isColumnsLoading: false
});

const mentionProjectsStore = useTaskBoardProjectsStore();
const mentionTaskBoardStore = useTaskBoardStore();

/** Сверяет участников с фактическим проектом задачи, в том числе при смене проекта черновика. */
const mentionParticipants = computed((): IEditorMentionParticipant[] => {
  const targetProjectId = props.task
    ? props.projectId
    : Number(locationState.projectId || props.projectId);
  const project = mentionProjectsStore.projects.find(
    candidate => candidate.id === targetProjectId
  );

  // Пока принадлежность не подтверждена, не предлагаем пользователей другого проекта.
  if (!project) return [];

  const memberIds = new Set(project.membersIds);
  const users = mentionTaskBoardStore.usersOptions.length
    ? mentionTaskBoardStore.usersOptions
    : props.users;

  return mapProjectMentionParticipants(
    users.filter(user => memberIds.has(user.key))
  );
});

let locationRequestId = 0;
const suggestedColumnId = ref(0);

/** Возвращает исходное расположение, включая открытие вне страницы проекта. */
const getInitialLocation = (): ITaskLocation => {
  // Подстановка применяется только к новой задаче и не меняет фиксированный контекст.
  const suggested = props.task ? null : props.initialLocation;

  return {
    projectId:
      Number(props.projectId || route.params.id || suggested?.projectId) || 0,
    boardId: Number(props.boardId || suggested?.boardId) || 0,
    // Сохранённую колонку используем только после проверки её наличия на доске.
    columnId: Number(
      props.task?.columnId ?? props.columnId ?? suggestedColumnId.value
    )
  };
};

const mapLocationOptions = (items: any[]): ITaskLocationOption[] =>
  items.map(item => ({
    key: String(item.id),
    value: String(item.title || item.name || `#${item.id}`)
  }));

const loadLocationColumns = async (
  boardId: number,
  requestId: number
): Promise<void> => {
  locationState.isColumnsLoading = true;
  try {
    const result = await boardApi.fetchBoard(boardId);
    if (requestId !== locationRequestId) return;
    if (!result.ok) {
      throw new Error('fetch board failed');
    }
    const permissions = getTaskPermissionsForBoard(
      permissionsForProject(Number(locationState.projectId)),
      boardId
    );
    locationState.columns = Array.isArray(result.data?.columns)
      ? result.data.columns.map(
          (column: { id: number; title: string }): ITaskLocationOption => ({
            key: String(column.id),
            value: column.title,
            disabled: props.task?.id
              ? column.id !== props.task.columnId &&
                !canMoveProjectTask(
                  permissions,
                  currentRoles.value,
                  'moveToColumnIds',
                  column.id
                )
              : !canCreateProjectTask(
                  permissions,
                  projectsStore.currentBoardUserId,
                  column.id
                )
          })
        )
      : [];
  } finally {
    if (requestId === locationRequestId) {
      locationState.isColumnsLoading = false;
    }
  }
};

const loadLocationBoards = async (
  projectId: number,
  requestId: number
): Promise<void> => {
  locationState.isBoardsLoading = true;
  try {
    const result = await boardApi.fetchProjectBoards(projectId);
    if (requestId !== locationRequestId) return;
    if (!result.ok) {
      throw new Error('fetch boards failed');
    }
    locationState.boards = Array.isArray(result.data)
      ? mapLocationOptions(result.data)
      : [];
  } finally {
    if (requestId === locationRequestId) {
      locationState.isBoardsLoading = false;
    }
  }
};

/** Загружает расположение и проверяет доступность необязательной подстановки. */
const hydrateLocation = async (): Promise<void> => {
  const requestId = ++locationRequestId;
  // Колонка прошлого открытия не должна попадать в новую подстановку.
  suggestedColumnId.value = 0;
  const initial = getInitialLocation();
  const hasSuggestedLocation = Boolean(
    props.initialLocation && !props.task && !props.projectId && !props.boardId
  );
  locationState.projectId = initial.projectId ? String(initial.projectId) : '';
  locationState.boardId = initial.boardId ? String(initial.boardId) : '';
  locationState.columnId = initial.columnId ? String(initial.columnId) : '';
  locationState.projects = [];
  locationProjectPermissions.value = new Map();
  locationState.boards = [];
  locationState.columns = [];
  if (props.readOnly) {
    // Используем подписи из разрешённого снимка, не запрашивая чужой проект.
    const context = props.readOnlyContext;
    locationState.projects = context ? [context.project] : [];
    locationState.boards = context ? [context.board] : [];
    locationState.columns = context ? [context.column] : [];
    return;
  }
  locationState.isProjectsLoading = true;

  try {
    const result = await boardApi.fetchProjects();
    if (requestId !== locationRequestId) return;
    if (!result.ok) {
      throw new Error('fetch projects failed');
    }
    const projects: ITaskLocationProject[] = Array.isArray(result.data)
      ? result.data
      : [];
    locationProjectPermissions.value = new Map(
      projects.map(project => [project.id, project.taskPermissions ?? null])
    );

    // Для строки загрузки пересекаем доступные проекты с участием её исполнителя.
    locationState.projects = projects
      .filter(
        project =>
          props.projectMemberId === undefined ||
          project.members?.some(
            member => String(member.userId) === props.projectMemberId
          )
      )
      .map(project => ({
        key: String(project.id),
        value: String(project.title)
      }));

    // Проект без выбранного участника также не восстанавливаем из подстановки.
    if (
      hasSuggestedLocation &&
      !locationState.projects.some(
        project => project.key === String(initial.projectId)
      )
    ) {
      locationState.projectId = '';
      locationState.boardId = '';
      return;
    }

    if (initial.projectId) {
      await loadLocationBoards(initial.projectId, requestId);
    }
    if (requestId !== locationRequestId) return;

    // Доска могла быть удалена или перемещена в другой проект после сохранения.
    if (
      hasSuggestedLocation &&
      !locationState.boards.some(board => board.key === String(initial.boardId))
    ) {
      locationState.boardId = '';
      return;
    }

    if (initial.boardId && requestId === locationRequestId) {
      await loadLocationColumns(initial.boardId, requestId);
    }
    if (requestId !== locationRequestId) return;

    // Удалённая или перемещённая колонка остаётся пустой для ручного выбора.
    const columnId = props.initialLocation?.columnId;
    if (
      hasSuggestedLocation &&
      columnId &&
      locationState.columns.some(column => column.key === String(columnId))
    ) {
      suggestedColumnId.value = columnId;
      locationState.columnId = String(initial.columnId || columnId);
    }
  } catch {
    if (requestId === locationRequestId) {
      showError('Не удалось загрузить расположение задачи');
    }
  } finally {
    if (requestId === locationRequestId) {
      locationState.isProjectsLoading = false;
    }
  }
};

const handleLocationProjectChange = async (
  value: string | string[]
): Promise<void> => {
  const selectedValue = Array.isArray(value) ? value[0] || '' : value;
  const requestId = ++locationRequestId;
  locationState.projectId = selectedValue;
  locationState.boardId = '';
  locationState.columnId = '';
  locationState.boards = [];
  locationState.columns = [];
  locationState.isBoardsLoading = false;
  locationState.isColumnsLoading = false;

  if (selectedValue) {
    try {
      await loadLocationBoards(Number(selectedValue), requestId);
    } catch {
      if (requestId === locationRequestId) {
        showError('Не удалось загрузить доски проекта');
      }
    }
  }
};

const handleLocationBoardChange = async (
  value: string | string[]
): Promise<void> => {
  const selectedValue = Array.isArray(value) ? value[0] || '' : value;
  const requestId = ++locationRequestId;
  locationState.boardId = selectedValue;
  locationState.columnId = '';
  locationState.columns = [];
  locationState.isColumnsLoading = false;

  if (selectedValue) {
    try {
      await loadLocationColumns(Number(selectedValue), requestId);
    } catch {
      if (requestId === locationRequestId) {
        showError('Не удалось загрузить колонки доски');
      }
    }
  }
};

/** Читает расположение без сброса промежуточного выбора; прежний сброс остаётся только при создании. */
const resolveLocation = (
  resetIncomplete = false
): {
  location: ITaskLocation;
  isIncompleteChange: boolean;
} => {
  const initial = getInitialLocation();
  const selected = {
    projectId: Number(locationState.projectId),
    boardId: Number(locationState.boardId),
    columnId: Number(locationState.columnId)
  };
  const isComplete = Boolean(
    selected.projectId && selected.boardId && selected.columnId
  );
  const hasLocationChange =
    selected.projectId !== initial.projectId ||
    selected.boardId !== initial.boardId ||
    selected.columnId !== initial.columnId;

  if (canChangeLocation.value && isComplete) {
    return { location: selected, isIncompleteChange: false };
  }

  if (resetIncomplete) {
    locationState.projectId = initial.projectId
      ? String(initial.projectId)
      : '';
    locationState.boardId = initial.boardId ? String(initial.boardId) : '';
    locationState.columnId = initial.columnId ? String(initial.columnId) : '';
  }
  return {
    location: initial,
    isIncompleteChange:
      canChangeLocation.value && hasLocationChange && !isComplete
  };
};

const toggleExpanded = (): void => {
  state.isExpanded = !state.isExpanded;
  writeExpandedPreference(state.isExpanded);
};

// Подзадачи текущей задачи
const subtasks = computed(() => {
  if (!props.task?.id || !props.allTasks) return [];
  return props.allTasks.filter(t => t.parentTaskId === props.task!.id);
});

/** Показывает смену родителя только у сохранённой задачи без собственных подзадач. */
const canChangeParent = computed(
  () => hasPersistedTask.value && subtasks.value.length === 0
);

/** Приводит серверный список задач к данным, необходимым выпадающему выбору. */
const mapParentTaskCandidates = (tasks: any[]): ITaskParentOption[] => {
  // Родителем выбирается только корневая карточка этой доски, кроме текущей задачи.
  return tasks
    .filter(
      task =>
        Number.isInteger(Number(task?.id)) &&
        !task?.parentTaskId &&
        Number(task.id) !== props.task?.id
    )
    .map(task => ({
      id: Number(task.id),
      taskNumber: Number(task.taskNumber),
      title: String(task.title || ''),
      parentTaskId: null
    }))
    .sort((left, right) => left.taskNumber - right.taskNumber);
};

/** Приводит задачи к штатному формату вариантов YBaseFilter. */
const parentTaskFilterOptions = computed(() =>
  mapParentTaskCandidates([
    ...props.allTasks,
    ...parentTaskCandidates.value,
    ...(loadedParentTask.value ? [loadedParentTask.value] : [])
  ])
    .filter(
      (option, index, options) =>
        options.findIndex(item => item.id === option.id) === index
    )
    .map(option => ({
      key: String(option.id),
      value: `${props.prefix ? `${props.prefix}-` : '№'}${option.taskNumber} ${
        option.title
      }`.trim()
    }))
);

/** Загружает полный набор корневых задач выбранной доски для выбора родителя. */
const loadParentTaskCandidates = async (): Promise<void> => {
  const requestId = ++parentTaskRequestId;
  // Уже загруженные карточки остаются безопасным fallback при сетевой ошибке.
  const localCandidates = mapParentTaskCandidates(props.allTasks);

  if (!props.boardId) {
    parentTaskCandidates.value = localCandidates;
    return;
  }

  state.isParentTasksLoading = true;
  try {
    // Непагинированный endpoint доски не скрывает родителей из следующих страниц.
    const result = await boardApi.fetchBoardTasks(props.boardId);
    if (!result.ok || !Array.isArray(result.data)) {
      throw new Error('parent tasks request failed');
    }
    if (requestId === parentTaskRequestId) {
      parentTaskCandidates.value = mapParentTaskCandidates(result.data);
    }
  } catch {
    if (requestId === parentTaskRequestId) {
      // При ошибке пользователь всё ещё может выбрать уже видимую карточку.
      parentTaskCandidates.value = localCandidates;
      showError('Не удалось загрузить полный список задач доски');
    }
  } finally {
    if (requestId === parentTaskRequestId) {
      state.isParentTasksLoading = false;
    }
  }
};

/** Обновляет полный список задач при открытии фильтра родителя. */
const handleParentTaskFilterOpenChange = (isOpened: boolean): void => {
  if (!isOpened) return;

  // Локальные карточки показываются сразу, пока сервер возвращает полный список.
  parentTaskCandidates.value = mapParentTaskCandidates(props.allTasks);
  void loadParentTaskCandidates();
};

/** Обрабатывает выбор и штатный сброс родителя из YBaseFilter. */
const handleParentTaskFilterChange = (value: string | string[]): void => {
  const selectedValue = Array.isArray(value) ? value[0] || '' : value;
  const currentValue = props.task?.parentTaskId
    ? String(props.task.parentTaskId)
    : '';

  // До ответа сервера фильтр продолжает показывать подтверждённую связь.
  parentTaskFilterValue.value = currentValue;
  if (selectedValue && !Number.isInteger(Number(selectedValue))) return;

  selectParentTask(selectedValue ? Number(selectedValue) : null);
};

/** Передаёт выбранного родителя странице и сразу закрывает выпадающий список. */
const selectParentTask = (parentTaskId: number | null): void => {
  if (!props.task?.id || parentTaskId === props.task.parentTaskId) return;

  emit('change-parent', props.task.id, parentTaskId);
};

/** Возвращает название колонки, которое используется как статус подзадачи. */
const getSubtaskColumnTitle = (columnId: number | null): string =>
  props.columns.find(column => column.id === columnId)?.title || 'Колонка';

/** Группирует подзадачи по колонкам и сохраняет порядок статусов на доске. */
const subtaskList = ref<HTMLElement | null>(null);
const draggedSubtask = ref<ITask | null>(null);
const dropColumnId = ref<number | null>(null);
const savingSubtaskMove = ref(false);
const permissionsStore = usePermissionsStore();

const groupedSubtasks = computed<ISubtaskGroup[]>(() => {
  // Собираем задачи каждой колонки, не меняя их исходный порядок в общем списке.
  const tasksByColumn = new Map<number | null, ITask[]>();
  if (draggedSubtask.value) {
    for (const column of props.columns) tasksByColumn.set(column.id, []);
  }
  subtasks.value.forEach(subtask => {
    // Переиспользуем существующий массив группы или создаём его для нового статуса.
    const columnTasks = tasksByColumn.get(subtask.columnId) || [];
    // Добавляем подзадачу в конец, чтобы сохранить серверный порядок.
    columnTasks.push(subtask);
    // Фиксируем группу по идентификатору текущей колонки.
    tasksByColumn.set(subtask.columnId, columnTasks);
  });

  // Индексируем порядок колонок один раз для сортировки сформированных групп.
  const columnOrderById = new Map(
    props.columns.map(column => [column.id, column.order])
  );

  // Преобразуем накопленные группы в структуру для шаблона.
  return Array.from(tasksByColumn.entries())
    .map(([columnId, tasks]) => ({
      columnId,
      key: columnId === null ? 'column-unassigned' : `column-${columnId}`,
      title: getSubtaskColumnTitle(columnId),
      order:
        columnId === null
          ? Number.MAX_SAFE_INTEGER
          : columnOrderById.get(columnId) ?? Number.MAX_SAFE_INTEGER,
      tasks
    }))
    .sort(
      (left, right) =>
        left.order - right.order ||
        (left.columnId ?? Infinity) - (right.columnId ?? Infinity)
    );
});

/** Обе стороны переноса проверяются по ролям самой подзадачи. */
function canDropSubtask(task: ITask, columnId: number): boolean {
  if (task.columnId === null || task.columnId === columnId) return false;
  const roles = getProjectTaskRoles(task, projectsStore.currentBoardUserId);

  return (
    canMoveProjectTask(
      taskPermissions.value,
      roles,
      'moveFromColumnIds',
      task.columnId
    ) &&
    canMoveProjectTask(
      taskPermissions.value,
      roles,
      'moveToColumnIds',
      columnId
    )
  );
}

/** Показывает захват только при наличии разрешённой целевой колонки. */
function canDragSubtask(task: ITask): boolean {
  return (
    !props.readOnly &&
    !isArchived.value &&
    !task.isArchived &&
    permissionsStore.canRequirement(PROJECTS_PERMISSIONS.update) &&
    props.columns.some(column => canDropSubtask(task, column.id))
  );
}

/** Использует обычный перенос доски с откатом строки при отказе сервера. */
async function saveSubtaskMove(
  taskId: number,
  columnId: number
): Promise<void> {
  const task = subtasks.value.find(subtask => subtask.id === taskId);
  if (
    savingSubtaskMove.value ||
    !task ||
    !canDragSubtask(task) ||
    !canDropSubtask(task, columnId)
  )
    return;

  savingSubtaskMove.value = true;
  try {
    const result = await autosaveStore.moveTaskOptimistic(task.id, columnId, 0);
    if (!result.ok) showError(result.message);
  } finally {
    savingSubtaskMove.value = false;
  }
}

const subtaskDrag = useTaskPointerDrag({
  onMove: (x, y) => {
    const group = document
      .elementFromPoint(x, y)
      ?.closest<HTMLElement>('[data-subtask-column]');
    const id = Number(group?.dataset.subtaskColumn);
    dropColumnId.value =
      group &&
      subtaskList.value?.contains(group) &&
      draggedSubtask.value &&
      canDropSubtask(draggedSubtask.value, id)
        ? id
        : null;
  },
  onDrop: () => {
    if (draggedSubtask.value && dropColumnId.value !== null)
      void saveSubtaskMove(draggedSubtask.value.id, dropColumnId.value);
  },
  onEnd: () => {
    draggedSubtask.value = null;
    dropColumnId.value = null;
  }
});

/** Порог движения и отмена клавишей Escape совпадают с поведением доски. */
function startSubtaskDrag(event: PointerEvent, task: ITask): void {
  if (!savingSubtaskMove.value && canDragSubtask(task))
    subtaskDrag.start(event, () => {
      draggedSubtask.value = task;
    });
}

watch([() => props.open, () => props.task?.id, () => props.boardId], () =>
  subtaskDrag.cancel()
);

// Ближайший родитель текущей задачи
const parentTask = computed(() => {
  const parentTaskId = props.draftParentTaskId ?? props.task?.parentTaskId;
  if (!parentTaskId || !props.allTasks) return null;
  return (
    props.allTasks.find(t => t.id === parentTaskId) ||
    parentTaskCandidates.value.find(task => task.id === parentTaskId) ||
    (loadedParentTask.value?.id === parentTaskId
      ? loadedParentTask.value
      : null) ||
    null
  );
});

// Родитель может быть вне загруженной страницы; получаем его сразу при открытии подзадачи.
watch(
  [() => props.open, () => props.draftParentTaskId ?? props.task?.parentTaskId],
  async ([open, parentId], _previous, onCleanup) => {
    let cancelled = false;
    onCleanup(() => {
      cancelled = true;
    });
    loadedParentTask.value = props.readOnlyContext?.parentTask ?? null;
    if (props.readOnly) return;
    if (!open || !parentId || parentTask.value) return;
    const result = await boardApi.fetchTask(Number(parentId));
    if (!cancelled && result.ok && result.data) {
      loadedParentTask.value =
        mapParentTaskCandidates([result.data])[0] ?? null;
    }
  },
  { immediate: true }
);

/** Подстановка расположения не переносит черновик в контекст другого экрана. */
const getDraftContext = (): ITaskDraftContext => ({
  projectId: Number(props.projectId || route.params.id) || 0,
  columnId: props.columnId ?? props.task?.columnId ?? null,
  taskId: props.task?.id ?? null,
  parentTaskId: props.draftParentTaskId ?? props.task?.parentTaskId ?? null,
  modalKind: props.draftKind
});

/** Восстанавливает задачу либо исходные значения новой формы из контекста открытия. */
const applyBaseFormState = (): void => {
  if (props.task) {
    state.form.linkedEntity = normalizeTaskEntity(props.task.linkedEntity);
    state.form.title = props.task.title;
    state.form.description = props.task.description;
    state.form.controllerIds = [
      ...(props.task.controllerIds ?? [String(props.task.createdById)])
    ];
    state.form.assigneeIds = [...props.task.assigneeIds];
    state.form.responsibleIds = [...(props.task.responsibleIds ?? [])];
    state.form.timeNormMinutes = props.task.timeNormMinutes ?? null;
    state.form.dueDate =
      props.readOnly && !props.task.dueDate
        ? null
        : props.task.dueDate
          ? new Date(props.task.dueDate)
          : new Date(props.task.startDate ?? createDefaultTaskDate());
    state.form.startDate =
      props.readOnly && !props.task.startDate
        ? null
        : new Date(props.task.startDate ?? createDefaultTaskDate());
    state.form.customAttributeValues = selectConfiguredCustomAttributeValues(
      props.task.customAttributeValues
    );
    state.form.approvalStatus = props.task.approvalStatus;
    state.form.priority = props.task.priority;
    state.form.tags = [...props.task.tags];
    state.taskNumber = props.task.taskNumber;
    return;
  }

  state.form.title = '';
  state.form.linkedEntity = null;
  state.form.description = '';
  state.form.controllerIds = projectsStore.currentBoardUserId
    ? [projectsStore.currentBoardUserId]
    : [];
  state.form.assigneeIds = [...(props.initialAssigneeIds ?? [])];
  state.form.responsibleIds = [];
  state.form.timeNormMinutes = null;
  state.form.dueDate = createDefaultTaskDate();
  state.form.startDate = createDefaultTaskDate();
  state.form.customAttributeValues = {};
  state.form.approvalStatus = '';
  state.form.priority = '';
  state.form.tags = [];
  state.taskNumber = generateTaskNumber();
};

/** Обновляет из нового серверного снимка только поля без локальных правок. */
const mergeRemoteTaskIntoForm = async (
  incomingSnapshot = createTaskSyncSnapshot(props.task)
): Promise<void> => {
  const previousSnapshot = lastSyncedTaskSnapshot;
  const nextSnapshot = incomingSnapshot;
  if (
    previousSnapshot?.updatedAt &&
    nextSnapshot?.updatedAt &&
    Date.parse(previousSnapshot.updatedAt) > Date.parse(nextSnapshot.updatedAt)
  )
    return;
  // Новый снимок становится базой для сравнения со следующим WS-событием.
  lastSyncedTaskSnapshot = nextSnapshot;

  if (
    !props.open ||
    !previousSnapshot ||
    !nextSnapshot ||
    previousSnapshot.id !== nextSnapshot.id
  ) {
    return;
  }

  isHydratingDraft = true;
  try {
    const nextPermissions = getTaskFieldPermissions(
      {
        id: nextSnapshot.id,
        createdById: props.task?.createdById,
        controllerIds: nextSnapshot.controllerIds,
        responsibleIds: nextSnapshot.responsibleIds,
        assigneeIds: nextSnapshot.assigneeIds
      },
      projectsStore.currentBoardUserId,
      taskPermissions.value
    );
    if (
      JSON.stringify(state.form.linkedEntity) ===
      JSON.stringify(previousSnapshot.linkedEntity)
    ) {
      state.form.linkedEntity = normalizeTaskEntity(nextSnapshot.linkedEntity);
    }
    if (
      !nextPermissions.canEditTaskManagers ||
      areTaskSyncArraysEqual(
        state.form.controllerIds ?? [],
        previousSnapshot.controllerIds ?? []
      )
    ) {
      state.form.controllerIds = [...nextSnapshot.controllerIds];
    }

    // Отзыв полномочий не оставляет в закрытых полях неподтверждённые правки.
    if (!nextPermissions.canEditFields) {
      state.form.title = nextSnapshot.title;
    }
    if (
      !nextPermissions.canEditTaskManagers ||
      areTaskSyncArraysEqual(
        state.form.responsibleIds,
        previousSnapshot.responsibleIds
      )
    ) {
      state.form.responsibleIds = [...nextSnapshot.responsibleIds];
    }
    if (!nextPermissions.canEditAssignees) {
      state.form.assigneeIds = [...nextSnapshot.assigneeIds];
    }
    if (
      !nextPermissions.canEditAttributes ||
      state.form.timeNormMinutes === previousSnapshot.timeNormMinutes
    ) {
      state.form.timeNormMinutes = nextSnapshot.timeNormMinutes;
    }
    if (!nextPermissions.canEditAttributes) {
      state.form.linkedEntity = normalizeTaskEntity(nextSnapshot.linkedEntity);
      state.form.priority = nextSnapshot.priority;
      state.form.tags = [...nextSnapshot.tags];
      state.form.approvalStatus = nextSnapshot.approvalStatus;
      state.form.customAttributeValues = selectConfiguredCustomAttributeValues(
        nextSnapshot.customAttributeValues
      );
    }

    // Равенство прежнему снимку означает, что пользователь поле не менял.
    if (state.form.title === previousSnapshot.title) {
      state.form.title = nextSnapshot.title;
    }
    if (state.form.description === previousSnapshot.description) {
      state.form.description = nextSnapshot.description;
    }
    if (
      areTaskSyncArraysEqual(
        state.form.assigneeIds,
        previousSnapshot.assigneeIds
      )
    ) {
      state.form.assigneeIds = [...nextSnapshot.assigneeIds];
    }
    if (
      !nextPermissions.canEditDueDate ||
      normalizeTaskSyncDate(state.form.dueDate) === previousSnapshot.dueDate
    ) {
      // Без права менять срок несохранённое значение не перекрывает данные сервера.
      state.form.dueDate = nextSnapshot.dueDate
        ? new Date(nextSnapshot.dueDate)
        : nextSnapshot.startDate
          ? new Date(nextSnapshot.startDate)
          : createDefaultTaskDate();
    }
    if (
      !nextPermissions.canEditStartDate ||
      normalizeTaskSyncDate(state.form.startDate) === previousSnapshot.startDate
    ) {
      // После снятия назначения начало работ снова берём с сервера.
      state.form.startDate = nextSnapshot.startDate
        ? new Date(nextSnapshot.startDate)
        : createDefaultTaskDate();
    }
    if (
      JSON.stringify(state.form.customAttributeValues) ===
      JSON.stringify(previousSnapshot.customAttributeValues)
    ) {
      state.form.customAttributeValues = selectConfiguredCustomAttributeValues(
        nextSnapshot.customAttributeValues
      );
    }
    if (state.form.approvalStatus === previousSnapshot.approvalStatus) {
      state.form.approvalStatus = nextSnapshot.approvalStatus;
    }
    if (state.form.priority === previousSnapshot.priority) {
      state.form.priority = nextSnapshot.priority;
    }
    if (areTaskSyncArraysEqual(state.form.tags, previousSnapshot.tags)) {
      state.form.tags = [...nextSnapshot.tags];
    }
    if (state.taskNumber === previousSnapshot.taskNumber) {
      state.taskNumber = nextSnapshot.taskNumber;
    }

    // Удалённое перемещение применяется, только если пользователь сам не выбирал колонку.
    if (locationState.columnId === String(previousSnapshot.columnId || '')) {
      locationState.columnId = String(nextSnapshot.columnId || '');
    }

    // Глубокий watcher формы должен увидеть флаг гидратации до автосохранения черновика.
    await nextTick();
  } finally {
    isHydratingDraft = false;
  }
};

/** Сравнивает поле формы с серверным значением, независимо от представления даты и порядка ID. */
const serializeTaskField = (field: string, value: unknown): string => {
  if (field === 'dueDate' || field === 'startDate')
    return JSON.stringify(normalizeTaskSyncDate(value as Date | null));
  return JSON.stringify(
    Array.isArray(value) ? [...value].map(String).sort() : value
  );
};

/** Копирует изменяемое поле, чтобы продолжение ввода не изменяло отправленный запрос. */
const cloneTaskField = (value: unknown): unknown => {
  if (Array.isArray(value)) return [...value];
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        item instanceof Date
          ? new Date(item)
          : Array.isArray(item)
            ? [...item]
            : item
      ])
    );
  }
  return value instanceof Date ? new Date(value) : value;
};

/** Выбирает только локальные отличия от последнего подтверждённого серверного снимка. */
const getPendingTaskPatch = (): ITaskFormPatch => {
  if (props.readOnly) return {};
  const baseline = lastSyncedTaskSnapshot;
  if (!baseline || baseline.id !== props.task?.id) return {};
  const patch: ITaskFormPatch = {};
  const access = fieldPermissions.value;
  const editable: Record<keyof typeof state.form, boolean> = {
    title: access.canEditFields,
    description: access.canEditDescription,
    controllerIds: access.canEditTaskManagers,
    responsibleIds: access.canEditTaskManagers,
    assigneeIds: access.canEditAssignees,
    startDate: access.canEditStartDate,
    dueDate: access.canEditDueDate,
    linkedEntity: access.canEditAttributes,
    priority: access.canEditAttributes,
    approvalStatus: access.canEditAttributes,
    timeNormMinutes: access.canEditAttributes,
    tags: access.canEditAttributes,
    customAttributeValues: access.canEditAttributes
  };

  for (const field of Object.keys(state.form) as (keyof typeof state.form)[]) {
    if (!editable[field]) continue;
    if (
      serializeTaskField(field, state.form[field]) !==
      serializeTaskField(field, baseline[field])
    ) {
      patch[field] = cloneTaskField(state.form[field]) as never;
    }
  }
  return patch;
};

/** Сравнивает выбранные даты без изменения ввода; одинаковые сроки разрешены. */
const isTaskDateOrderInvalid = (): boolean => {
  return Boolean(
    state.form.startDate &&
      state.form.dueDate &&
      state.form.dueDate.getTime() < state.form.startDate.getTime()
  );
};

/** Сохраняет все накопленные правки по очереди, включая введённые во время предыдущего запроса. */
const flushChanges = async (includeDescription = true): Promise<boolean> => {
  if (props.readOnly) return true;
  if (isArchived.value) return true;
  if (autosaveTimer) clearTimeout(autosaveTimer);
  autosaveTimer = null;
  if (!props.task?.id) return true;
  if (autosaveInFlight) {
    const pendingSave = autosaveInFlight;
    const saved = await pendingSave.promise;
    const pendingPatch = getPendingTaskPatch();
    if (!includeDescription) delete pendingPatch.description;

    // Старый отказ не должен поглотить исправление, введённое во время запроса.
    if (
      props.task?.id === pendingSave.taskId &&
      (saved || JSON.stringify(pendingPatch) !== pendingSave.patchKey)
    )
      return flushChanges(includeDescription);

    return saved;
  }
  if (isHydratingDraft || isTextComposing.value || isTaskContentUploading.value)
    return false;
  const taskId = props.task.id;
  let closeAfterMove = false;
  let didSave = false;
  /** Выполняет один устойчивый цикл сохранения для конкретной открытой задачи. */
  const savePendingChanges = async (): Promise<boolean> => {
    try {
      while (props.task?.id === taskId) {
        const patch = getPendingTaskPatch();
        // Фоновые записи атрибутов не дробят редактирование описания на события истории.
        if (!includeDescription) delete patch.description;

        saveOperation.patchKey = JSON.stringify(patch);
        const fields = Object.keys(patch) as (keyof typeof state.form)[];
        const { location, isIncompleteChange } = resolveLocation();
        const shouldMove =
          canChangeLocation.value &&
          !isIncompleteChange &&
          location.columnId !== lastSyncedTaskSnapshot?.columnId;
        // Промежуточный выбор расположения не перемещает задачу и не мешает записи других полей.
        if (!fields.length && !shouldMove) {
          const hasPendingText = Object.keys(getPendingTaskPatch()).length > 0;
          saveStatus.value = hasPendingText ? 'pending' : 'saved';
          saveError.value = '';
          // Подтверждённая сервером запись не ждёт вспомогательного хранилища браузера.
          if (didSave && !hasPendingText)
            void deleteTaskDraft(getDraftContext()).catch(() => {});
          if (hasPendingText) void persistDraftNow();
          return true;
        }
        if (isTextComposing.value || isTaskContentUploading.value) return false;
        if (patch.title !== undefined && !patch.title.trim())
          throw new Error(
            'Введите название задачи — изменения пока не сохранены'
          );
        if (patch.startDate === null)
          throw new Error(
            'Укажите дату начала работ — изменения пока не сохранены'
          );
        if (patch.dueDate === null)
          throw new Error(
            'Укажите требуемое время готовности. Изменения пока не сохранены'
          );

        // Позднее начало показывает просрочку; порядок проверяется только для нового срока.
        if (patch.dueDate !== undefined && isTaskDateOrderInvalid()) {
          throw new Error(
            'Требуемое время готовности не может быть раньше даты начала работ'
          );
        }

        saveStatus.value = 'saving';
        if (fields.length) {
          const result = await autosaveStore.updateTask(taskId, patch);
          if (!result.ok || !result.data)
            throw new Error(result.message || 'Не удалось сохранить изменения');
          if (props.task?.id !== taskId) return true;
          const response = createTaskSyncSnapshot(result.data);
          const baseline = lastSyncedTaskSnapshot;
          const latest =
            baseline?.updatedAt &&
            response?.updatedAt &&
            Date.parse(baseline.updatedAt) > Date.parse(response.updatedAt)
              ? baseline
              : response;
          if (latest) {
            // Принятый сервером ввод больше не считается черновиком; более новый ввод сохраняется следующим запросом.
            for (const field of fields) {
              if (
                serializeTaskField(field, state.form[field]) ===
                serializeTaskField(field, patch[field])
              ) {
                state.form[field] = (
                  (field === 'dueDate' || field === 'startDate') &&
                  latest[field]
                    ? new Date(String(latest[field]))
                    : cloneTaskField(latest[field])
                ) as never;
              }
            }
            await mergeRemoteTaskIntoForm(latest);
          }
          didSave = true;
        }
        if (shouldMove && props.task?.id === taskId) {
          const result = await autosaveStore.relocateTask(
            taskId,
            location.columnId,
            location.boardId
          );
          if (!result.ok) throw new Error(result.message);
          if (lastSyncedTaskSnapshot)
            lastSyncedTaskSnapshot.columnId = location.columnId;
          emit('location-saved', taskId, location.columnId);
          closeAfterMove =
            location.boardId !== props.boardId ||
            location.projectId !== props.projectId;
          didSave = true;
        }
        await nextTick();
      }
      return true;
    } catch (error) {
      saveStatus.value = 'error';
      const message =
        error instanceof Error
          ? error.message
          : 'Не удалось сохранить изменения';
      // Реальный отказ записи использует штатное уведомление без дополнительных элементов формы.
      if (saveError.value !== message) showError(message);
      saveError.value = message;
      // Резервный черновик не удерживает очередь исправлений после ошибки.
      void persistDraftNow();
      return false;
    }
  };
  const saveOperation: ITaskAutosaveOperation = {
    taskId,
    patchKey: '',
    promise: Promise.resolve().then(savePendingChanges)
  };
  autosaveInFlight = saveOperation;
  try {
    const result = await saveOperation.promise;
    if (result && closeAfterMove) emit('unmount-close');

    return result;
  } finally {
    if (autosaveInFlight === saveOperation) autosaveInFlight = null;
  }
};

/** Сохраняет атрибуты сразу, а описание оставляет в черновике до завершения редактирования. */
const scheduleTaskAutosave = (): void => {
  if (props.readOnly) return;
  if (isArchived.value) return;
  if (
    !props.open ||
    !props.task ||
    isHydratingDraft ||
    isTextComposing.value ||
    isTaskContentUploading.value
  )
    return;
  const patch = getPendingTaskPatch();
  delete patch.description;

  const { location, isIncompleteChange } = resolveLocation();
  const shouldMove =
    canChangeLocation.value &&
    !isIncompleteChange &&
    location.columnId !== lastSyncedTaskSnapshot?.columnId;
  if (!Object.keys(patch).length && !shouldMove) return;
  if (autosaveTimer) clearTimeout(autosaveTimer);
  if (saveStatus.value !== 'saving') saveStatus.value = 'pending';
  const textOnly =
    Object.keys(patch).every(
      field => field === 'title' || field === 'description'
    ) && !shouldMove;
  autosaveTimer = setTimeout(
    () => {
      void flushChanges(false);
    },
    textOnly ? 600 : 0
  );
};

/** Завершение составного ввода запускает обычное сохранение целого пользовательского символа. */
const handleCompositionEnd = (): void => {
  isTextComposing.value = false;
  scheduleTaskAutosave();
};

/** Уход из поля сохраняет атрибуты; описание подтверждается при сохранении или закрытии карточки. */
const handleAutosaveBlur = (event: FocusEvent): void => {
  const target = event.target;
  // Выбор доски/колонки и редактор комментария не являются текстовыми полями задачи.
  if (
    target !== titleInputRef.value &&
    !(
      target instanceof HTMLElement &&
      target.isContentEditable &&
      target.closest('.task-modal__description')
    )
  )
    return;
  if (props.task && !isHydratingDraft && !isTextComposing.value)
    void flushChanges(false);
};

/** Ссылка на вложение сохраняется только после завершения штатной загрузки файла. */
const handleContentUploading = (uploading: boolean): void => {
  isTaskContentUploading.value = uploading;
  if (!uploading) scheduleTaskAutosave();
};

/** Сохраняет резервный черновик; существующая задача не получает копию просто от просмотра. */
const persistDraftNow = async () => {
  if (!props.open) {
    return;
  }

  if (props.task && !Object.keys(getPendingTaskPatch()).length) return;

  try {
    await saveTaskDraft(getDraftContext(), {
      linkedEntity: normalizeTaskEntity(state.form.linkedEntity),
      title: state.form.title,
      description: state.form.description,
      controllerIds: [...state.form.controllerIds],
      responsibleIds: [...state.form.responsibleIds],
      timeNormMinutes: state.form.timeNormMinutes,
      assigneeIds: [...state.form.assigneeIds],
      dueDate: state.form.dueDate,
      startDate: state.form.startDate,
      customAttributeValues: cloneTaskField(
        state.form.customAttributeValues
      ) as TTaskAttributeValues,
      approvalStatus: state.form.approvalStatus,
      priority: state.form.priority,
      tags: [...state.form.tags],
      taskNumber: state.taskNumber
    });
  } catch {
    // draft autosave is best-effort
  }
};

const scheduleDraftSave = () => {
  if (!props.open || isHydratingDraft) {
    return;
  }
  scheduleTaskAutosave();

  if (draftSaveTimer) {
    clearTimeout(draftSaveTimer);
  }

  draftSaveTimer = setTimeout(() => {
    void persistDraftNow();
  }, DRAFT_SAVE_DEBOUNCE_MS);
};

watch(
  () => ({
    linkedEntity: state.form.linkedEntity,
    title: state.form.title,
    description: state.form.description,
    controllerIds: state.form.controllerIds,
    responsibleIds: state.form.responsibleIds,
    timeNormMinutes: state.form.timeNormMinutes,
    assigneeIds: state.form.assigneeIds,
    dueDate: state.form.dueDate,
    startDate: state.form.startDate,
    customAttributeValues: state.form.customAttributeValues,
    approvalStatus: state.form.approvalStatus,
    priority: state.form.priority,
    tags: state.form.tags,
    taskNumber: state.taskNumber,
    open: props.open
  }),
  () => {
    scheduleDraftSave();
  },
  { deep: true }
);

watch(
  () => [
    props.open,
    props.task?.id,
    props.task ? null : props.projectId,
    props.task ? null : props.boardId,
    props.task ? null : props.initialLocation?.projectId,
    props.task ? null : props.initialLocation?.boardId,
    props.task ? null : props.initialLocation?.columnId,
    props.task ? null : props.initialAssigneeIds,
    props.projectMemberId,
    props.task ? null : props.columnId,
    props.task ? null : props.draftParentTaskId
  ],
  async ([isOpen], _previous, onCleanup) => {
    let cancelled = false;
    onCleanup(() => {
      cancelled = true;
    });
    entityInfo.value = null;
    entityInfoOpen.value = false;
    if (!isOpen) {
      entityPickerOpen.value = false;
      // Закрытая форма при следующем открытии начинает с последнего серверного снимка.
      lastSyncedTaskSnapshot = createTaskSyncSnapshot(props.task);
      return;
    }

    isHydratingDraft = true;
    if (autosaveTimer) clearTimeout(autosaveTimer);
    autosaveTimer = null;
    saveStatus.value = 'saved';
    saveError.value = '';
    // Каждое открытие начинает отслеживание пользовательских правок заново.
    isDescriptionChangedByUser = false;
    lastSyncedTaskSnapshot = createTaskSyncSnapshot(props.task);
    applyBaseFormState();
    void hydrateLocation();

    try {
      // У существующей задачи источником формы остаётся серверный снимок.
      // Локальное восстановление, как прежде, применяется только к новой задаче.
      const draft = props.task ? null : await loadTaskDraft(getDraftContext());
      if (cancelled) return;
      if (draft) {
        state.form.linkedEntity = normalizeTaskEntity(draft.linkedEntity);
        state.form.title = draft.title;
        state.form.description = draft.description;
        state.form.responsibleIds = [...(draft.responsibleIds ?? [])];
        state.form.timeNormMinutes = draft.timeNormMinutes ?? null;
        state.form.controllerIds = [
          ...(draft.controllerIds?.length
            ? draft.controllerIds
            : state.form.controllerIds)
        ];
        // Явный исполнитель строки важнее состава исполнителей прежнего черновика.
        state.form.assigneeIds = [
          ...(props.initialAssigneeIds ?? draft.assigneeIds)
        ];
        state.form.dueDate = draft.dueDate
          ? new Date(draft.dueDate)
          : createDefaultTaskDate();
        state.form.startDate = draft.startDate
          ? new Date(draft.startDate)
          : createDefaultTaskDate();
        state.form.customAttributeValues = {
          ...(draft.customAttributeValues || {})
        };
        state.form.approvalStatus = draft.approvalStatus;
        state.form.priority = draft.priority;
        state.form.tags = [...draft.tags];
        state.taskNumber = draft.taskNumber;
      }
    } catch {
      // ignore draft restore errors
    } finally {
      if (!cancelled) {
        await nextTick();
        isHydratingDraft = false;
        await focusCreateTaskTitle();
      }
    }
  },
  { immediate: true }
);

watch(
  () => props.task,
  () => {
    // Deep-наблюдение охватывает как новый объект ответа, так и обновление на месте.
    void mergeRemoteTaskIntoForm();
  },
  { deep: true }
);

/** Escape закрывает задачу сразу; защита UI-kit от повторного клика остаётся для мыши. */
const handleTaskEscape = (event: KeyboardEvent): void => {
  if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing)
    return;
  event.preventDefault();
  event.stopPropagation();
  void handleCancel();
};

/** Проверяет обязательные даты; порядок — при создании или изменении требуемого срока. */
const validateRequiredTaskDates = (): boolean => {
  if (state.form.startDate && state.form.dueDate) {
    // Закрытие существующей задачи не должно блокироваться из-за переноса начала за срок.
    if (
      (!props.task || getPendingTaskPatch().dueDate !== undefined) &&
      isTaskDateOrderInvalid()
    ) {
      showError(
        'Требуемое время готовности не может быть раньше даты начала работ'
      );

      return false;
    }

    return true;
  }

  // Явное действие пользователя повторяет уведомление независимо от ошибки автосохранения.
  const message = !state.form.startDate
    ? !state.form.dueDate
      ? 'Укажите дату начала работ и требуемое время готовности'
      : 'Укажите дату начала работ'
    : 'Укажите требуемое время готовности';

  showError(message);

  return false;
};

/** Закрывает сохранённую задачу только после проверки дат и подтверждения правок. */
const handleCancel = async (): Promise<void> => {
  if (!props.open || props.isSaving || isClosing.value) {
    return;
  }

  if (props.task) {
    // Архив доступен только для просмотра; его закрытие не требует редактирования дат.
    if (
      !isArchived.value &&
      fieldPermissions.value.canEditDueDate &&
      !validateRequiredTaskDates()
    )
      return;

    isClosing.value = true;
    try {
      if (await flushChanges()) emit('unmount-close');
    } finally {
      isClosing.value = false;
    }
    return;
  }

  if (draftSaveTimer) {
    clearTimeout(draftSaveTimer);
    draftSaveTimer = null;
  }

  await persistDraftNow();
  emit('unmount-close');
};

const copyTaskLink = async () => {
  if (!props.task?.id) {
    showError('Ссылка доступна только для сохраненной задачи');
    return;
  }

  const url = new URL(window.location.href);
  url.searchParams.set('task', String(props.task.id));

  try {
    const tempElement = document.createElement('textarea');
    tempElement.value = url.toString();
    const openDialogs = document.querySelectorAll('dialog[open]');
    const lastDialog = openDialogs.length
      ? openDialogs[openDialogs.length - 1]
      : null;
    if (lastDialog) {
      lastDialog.append(tempElement);
    } else {
      document.body.append(tempElement);
    }
    tempElement.select();
    tempElement.setSelectionRange(0, 99999);
    document.execCommand('copy');
    tempElement.remove();

    showSuccess('Ссылка на задачу скопирована');
  } catch {
    showError('Не удалось скопировать ссылку');
  }
};

/** Передаёт форму родителю только один раз за цикл сохранения. */
const handleSave = (): void => {
  if (props.readOnly) return;
  if (props.task) {
    void flushChanges();
    return;
  }
  if (isTaskContentUploading.value) {
    showWarning('Дождитесь завершения загрузки файла');
    return;
  }

  if (props.isSaving || !state.form.title.trim()) return;
  if (!validateRequiredTaskDates()) return;

  const { location, isIncompleteChange } = resolveLocation(
    !isCreatingTaskAtFixedLocation.value
  );
  if (isCreatingTaskAtFixedLocation.value && isIncompleteChange) {
    showWarning('Выберите доску и колонку для новой задачи');
    return;
  }

  if (draftSaveTimer) {
    clearTimeout(draftSaveTimer);
    draftSaveTimer = null;
  }

  emit('unmount-save', {
    linkedEntity: normalizeTaskEntity(state.form.linkedEntity),
    title: state.form.title,
    description: state.form.description,
    descriptionChanged: isDescriptionChangedByUser,
    columnId: props.columnId,
    parentTaskId: props.draftParentTaskId ?? props.task?.parentTaskId ?? null,
    controllerIds: state.form.controllerIds,
    responsibleIds: state.form.responsibleIds,
    timeNormMinutes: state.form.timeNormMinutes,
    assigneeIds: state.form.assigneeIds,
    priority: state.form.priority,
    tags: state.form.tags,
    dueDate: state.form.dueDate,
    startDate: state.form.startDate,
    customAttributeValues: state.form.customAttributeValues,
    approvalStatus: state.form.approvalStatus,
    taskNumber: state.taskNumber,
    location,
    locationFallbackUsed: isIncompleteChange
  });
};

const handleSaveShortcut = (event: KeyboardEvent): void => {
  const isSaveShortcut =
    (event.ctrlKey || event.metaKey) &&
    !event.altKey &&
    !event.shiftKey &&
    event.code === 'KeyS';

  if (!props.open || !isSaveShortcut) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();

  if (event.repeat || event.isComposing) {
    return;
  }

  handleSave();
};

const handleAddSubtask = async () => {
  if (props.readOnly) return;
  if (!canCreateSubtasks.value || !props.task?.id) return;
  if (!(await flushChanges())) return;
  // Закрываем текущий модал и просим ProjectPage открыть новый с parentTaskId
  emit('create-subtask', props.task.id);
};

watch(
  () => [
    locationState.projectId,
    locationState.boardId,
    locationState.columnId
  ],
  scheduleTaskAutosave
);

/** Предотвращает закрытие вкладки с ещё не подтверждённым текстом; обычное закрытие карточки ждёт flushChanges. */
const handleUnsavedPageExit = (event: BeforeUnloadEvent): void => {
  if (
    !props.open ||
    !props.task ||
    (!autosaveInFlight && !Object.keys(getPendingTaskPatch()).length)
  )
    return;
  void persistDraftNow();
  event.preventDefault();
  event.returnValue = '';
};
window.addEventListener('beforeunload', handleUnsavedPageExit);
onBeforeUnmount(() => {
  if (autosaveTimer) clearTimeout(autosaveTimer);
  if (draftSaveTimer) clearTimeout(draftSaveTimer);
  window.removeEventListener('beforeunload', handleUnsavedPageExit);
  void persistDraftNow();
});
defineExpose({ flushChanges });

watch(
  () => props.open,
  async isOpen => {
    if (isOpen) {
      return;
    }

    if (draftSaveTimer) {
      clearTimeout(draftSaveTimer);
      draftSaveTimer = null;
    }

    if (
      !props.task &&
      !state.form.title.trim() &&
      !state.form.description.trim()
    ) {
      try {
        await deleteTaskDraft(getDraftContext());
      } catch {
        // ignore cleanup errors
      }
    }
  }
);
const modalTourInstanceId = useId();
const modalTourTarget = `ModalTask-Main-${modalTourInstanceId}`;

/** Привязывает подсказки к открытому окну задачи или подзадачи. */
const getModalTourSteps = (): TourStep[] => {
  // Родительская задача остаётся в DOM под открытой подзадачей.
  const root = `[data-tour-id="${CSS.escape(modalTourTarget)}"]`;

  return modalTaskTour.map(step => ({
    ...step,
    attachTo: {
      element:
        step.attachTo.element === '[data-tour-id="ModalTask-Main"]'
          ? root
          : `${root} ${step.attachTo.element}`
    }
  }));
};

const { startThisTour } = useTour(
  `modal-task-tour-${modalTourInstanceId}`,
  getModalTourSteps
);
</script>

<style scoped>
/* === Шапка === */

.task-modal__parent-filter :deep(.filter__options) {
  box-sizing: border-box;
  width: min(360px, calc(100vw - 32px));
  max-width: calc(100vw - 32px);
}

/* === Номер родительской задачи (inline) === */
.task-modal__parent-number {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-brand, #407bff);
  cursor: pointer;
  transition: opacity 0.15s;
}

.task-modal__parent-number:hover {
  opacity: 0.7;
}

.task-modal__number-separator {
  font-size: 14px;
  color: var(--text-disabled);
  margin: 0;
}

/* === Секции === */
/* В компактном режиме всё содержимое растёт внутри единственной прокрутки dialog. */
.task-modal:not(.task-modal--expanded) {
  overflow-y: auto;
  overflow-x: hidden;
}

.task-modal:not(.task-modal--expanded) :deep(.modal-yui-kit__modal-content),
.task-modal:not(.task-modal--expanded) :deep(.modal-right__content),
.task-modal:not(.task-modal--expanded) :deep(.task-modal__body) {
  height: auto;
}

.task-modal:not(.task-modal--expanded) :deep(.modal-yui-kit__modal-content),
.task-modal:not(.task-modal--expanded) :deep(.task-modal__columns),
.task-modal:not(.task-modal--expanded) :deep(.task-modal__left) {
  overflow: visible;
}

.task-modal:not(.task-modal--expanded) :deep(.task-modal__columns),
.task-modal:not(.task-modal--expanded) :deep(.task-modal__left) {
  flex: 0 0 auto;
}

.task-modal:not(.task-modal--expanded) :deep(.task-modal__left > section) {
  flex-shrink: 0;
}

.task-modal:not(.task-modal--expanded) :deep(.task-comments),
.task-modal:not(.task-modal--expanded) :deep(.task-modal__comments-section),
.task-modal:not(.task-modal--expanded) :deep(.comments-container),
.task-modal:not(.task-modal--expanded) :deep(.modal-comment__content),
.task-modal:not(.task-modal--expanded) :deep(.comment-content) {
  height: auto;
  overflow: visible;
}

.task-modal__section {
  padding: 16px 0;
}

.task-modal__attributes {
  padding-top: 20px;
  border-bottom: 1px solid var(--border-table);
}

/* Просмотр сохраняет обычный контраст текста и позволяет выделять описание. */
.task-modal--read-only :deep(.tiptap-editor--readonly) {
  opacity: 1;
  pointer-events: auto;
}

.task-modal__comments-section {
  padding-top: 16px;
  position: relative;
  z-index: 1;
  min-width: 0;
  overflow-x: hidden;
}

.task-modal__comments-target {
  display: contents;
}

/* В компактном режиме список растёт по контенту и прокручивается вместе со всем окном. */
.task-modal__comments-section :deep(.comments-container) {
  height: auto;
}

.task-modal__comments-section :deep(.center_block),
.task-modal__right :deep(.center_block) {
  height: auto;
  padding-bottom: 0;
}

/* В широком режиме комментарии занимают доступную высоту правой колонки. */
.task-modal__right :deep(.comments-container) {
  height: 100%;
  min-height: 0;
}

/* === Title input === */
/* === Атрибуты === */
.task-modal__attr-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.task-modal__creator-fields,
.task-modal__custom-fields {
  display: flex;
  flex-direction: column;
  gap: inherit;
}

.task-modal__attributes-divider {
  width: 100%;
  flex-shrink: 0;
  border: none;
  border-top: 1px solid var(--border-table);
  margin: 0;
}

.task-modal__executor-heading {
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
}

.task-modal__attr-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 32px;
}

.task-modal__entity {
  display: flex;
  align-items: center;
  max-width: 60%;
  min-width: 0;
  height: 34px;
  box-sizing: border-box;
  border: 1px solid var(--border-table);
  border-radius: 10px;
  background: var(--surface-overlay);
}

.task-modal__entity-select.button-yui-kit {
  height: 32px;
  min-height: 0;
  min-width: 0;
  padding: 6px 8px;
  border: 0;
  border-radius: 9px;
  background: transparent;
}

.task-modal__entity-select.button-yui-kit:hover {
  background: var(--table-surface-hover, #f2f7ff);
}

.task-modal__entity-select.button-yui-kit:active {
  background: transparent;
}

.task-modal__entity-select :deep(.base-yui-kit),
.task-modal__entity-select :deep(.badges-text) {
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-modal__attr-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: bold;
  color: var(--text-secondary);
}

/* В YUI галочка task-status задана белым; в атрибутах она следует поверхности темы. */
.task-modal__status-icon :deep(path[stroke='white']) {
  stroke: var(--surface-overlay);
}

.task-modal__attr-type-icon {
  width: 16px;
  height: 16px;
  flex: 0 0 16px;
  background-color: currentColor;
  mask-position: center;
  mask-repeat: no-repeat;
  mask-size: 16px 16px;
  -webkit-mask-position: center;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-size: 16px 16px;
}

.task-modal__attr-type-icon--text {
  mask-image: url('./assets/task-attribute-text.svg');
  -webkit-mask-image: url('./assets/task-attribute-text.svg');
}

.task-modal__attr-type-icon--number {
  mask-image: url('./assets/task-attribute-number.svg');
  -webkit-mask-image: url('./assets/task-attribute-number.svg');
}

.task-modal__attr-value {
  background: none;
  border: 1px solid var(--border-table, #e8e8e8);
  border-radius: 5px;
  padding: 4px 12px;
  font-size: 13px;
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s;
}

.task-modal__attr-value--empty {
  color: var(--text-secondary);
}

.task-modal__attr-value:hover {
  background: var(--table-surface-hover, #f2f7ff);
  border-color: var(--text-brand);
}

/* === Дата === */
.task-modal__attr-date {
  display: flex;
  align-items: center;
  gap: 6px;
}

.task-modal__attr-date-text {
  font-size: 13px;
  color: var(--text-disabled);
  letter-spacing: 1px;
}

/* === Общий компактный фильтр для атрибутов === */
.task-modal__compact-filter {
  --filter-padding: 7px 10px;
  --board-user-filter-options-left: auto;
  --board-user-filter-options-right: 0;
  margin-left: auto;
  width: fit-content;
}

.task-modal__compact-filter :deep(.select-list-yui-kit) {
  --width: fit-content;
  position: relative;
}

.task-modal__compact-filter :deep(.filter__header) {
  height: 34px;
  border: 1px solid var(--border-table);
  border-radius: 10px;
}

.task-modal__compact-filter :deep(.filter__header-title:empty) {
  display: none;
}

.task-modal__compact-filter :deep(.filter__header:hover) {
  background: var(--table-surface-hover, #f2f7ff);
  border-color: transparent;
}

.task-modal__entity-select :deep(.default-yui-kit span.badges-text),
.task-modal__compact-filter
  :deep(.filter__options-badge.default-yui-kit span.badges-text) {
  color: var(--text-secondary);
  background-color: var(--surface-input-secondary);
}

.task-modal__compact-filter :deep(.filter__values) {
  right: 0;
  left: auto;
}

/* === Фильтр утверждения (YFilterTag компактный) === */
.task-modal__approval-tag {
  margin-left: auto;
  width: fit-content;
}

.task-modal__approval-tag :deep(.filter-yui-kit__wrapper) {
  height: 34px;
  padding: 7px 10px;
  border: 1px solid var(--border-table);
  border-radius: 10px;
  gap: 5px;
}

.task-modal__approval-tag :deep(.filter-yui-kit__wrapper:hover) {
  background: var(--table-surface-hover, #f2f7ff);
}

.task-modal__approval-tag :deep(.filter-yui-kit__select-wrapper) {
  /* Меню должно перекрывать соседнее поле даты со слоем 100. */
  z-index: 101;
  right: 0;
  left: auto;
  min-width: 120px;
  width: auto;
}

/* Скрываем дивидер когда ничего не выбрано */
.task-modal__approval-tag
  :deep(
    .filter-yui-kit__select-list.selected-yui-kit:not(
        :has(.green-yui-kit, .red-yui-kit)
      )
      + .filter-yui-kit__select__divider
  ) {
  display: none;
}

/* Скрываем иконку фильтра */
.task-modal__approval-tag :deep(.filter-yui-kit__wrapper > .icon-yui-kit) {
  display: none;
}

/* Скрываем badge «Все» (класс default-yui-kit) */
.task-modal__approval-tag :deep(.base-yui-kit.default-yui-kit) {
  display: none;
}

/* Когда тег выбран — скрываем title «Не выбрано» */
.task-modal__approval-tag
  :deep(.filter-yui-kit__wrapper:has(.green-yui-kit, .red-yui-kit) > span) {
  display: none;
}

/* Стиль span «Не выбрано» — точно как badge default-yui-kit */
.task-modal__approval-tag :deep(.filter-yui-kit__wrapper > span) {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary);
  background-color: var(--surface-input-secondary);
  padding: 2px 6px 3px 6px;
  border-radius: 5px;
  line-height: normal;
}

/* === Системные даты и атрибут даты (компактные) === */
.task-modal__due-date {
  flex: 0 0 var(--task-modal-date-control-width);
  margin-left: auto;
  width: var(--task-modal-date-control-width);
}

/* Дата, время и очистка занимают полную ширину, а не прежние 140px одной даты. */
.task-modal__due-date.task-modal__due-date--with-time {
  flex: 0 0 auto;
  width: max-content;
  max-width: 100%;
}

.task-modal__attr-row:has(.task-modal__due-date--with-time) {
  flex-wrap: wrap;
}

.task-modal__due-date :deep(.date-picker-yui-kit__wrapper),
.task-modal__due-date :deep(.popover-wrapper),
.task-modal__due-date :deep(.popover-trigger),
.task-modal__due-date :deep(.data-picker-choose) {
  width: 100%;
}

.task-modal__due-date :deep(.date-picker-yui-kit__header-btn) {
  --header-padding: 7px 10px;
  --border: var(--border-table);
  flex-wrap: nowrap;
  width: 100%;
  padding-left: 10px;
  height: 34px;
  border-radius: 10px;
  box-sizing: border-box;
  white-space: nowrap;
}

.task-modal__due-date :deep(.date-picker-yui-kit__header-btn > span) {
  min-width: 0;
  white-space: nowrap;
}

.task-modal__due-date
  :deep(.date-picker-yui-kit__header-btn > .icon-yui-kit:first-child) {
  display: none;
}

/* Текстовые и числовые атрибуты используют тот же фон, что поля проекта. */
.task-modal__custom-input.input-yui-kit,
.task-modal__custom-number.input-yui-kit {
  background-color: var(--table-surface-header);
}

.task-modal__custom-input {
  --radius: 10px;
  flex: 0 0 var(--task-modal-date-control-width);
  width: var(--task-modal-date-control-width);
  height: 34px;
  margin-left: auto;
  box-sizing: border-box;
}

.task-modal__custom-input :deep(.input-yui-kit__input) {
  height: 100%;
  padding: 7px 10px;
}

.task-modal__custom-number {
  --radius: 10px;
  flex: 0 0 var(--task-modal-date-control-width);
  width: var(--task-modal-date-control-width);
  min-width: 0;
  max-width: var(--task-modal-date-control-width);
  height: 34px;
  margin-left: auto;
  box-sizing: border-box;
}

.task-modal__custom-number :deep(.input-yui-kit__input) {
  width: 100%;
  min-width: 0;
  height: 100%;
  padding: 7px 10px;
}

.task-modal__custom-number :deep(.input-yui-kit__buttons) {
  margin-right: 6px;
}

.task-modal__custom-number :deep(.input-yui-kit__buttons button) {
  width: 20px !important;
  height: 13px !important;
}

.task-modal__custom-number :deep(.input-yui-kit__buttons .icon-yui-kit) {
  width: 11px;
  height: 11px;
}

.task-modal__due-date :deep(.date-picker-yui-kit__header-btn:hover) {
  background: var(--table-surface-hover, #f2f7ff);
}

.task-modal__due-date :deep(.date-picker-yui-kit__wrapper) {
  position: relative;
  z-index: 100;
}

.task-modal__due-date :deep(.date-picker-close-yui-kit) {
  padding: 0;
  min-height: auto;
  min-width: auto;
}

/* === Нижние кнопки === */
.task-modal__bottom-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.task-modal :deep(.modal-right__bottom) {
  z-index: 1000;
  flex: 0 0 auto;
  isolation: isolate;
  background-color: var(--surface-overlay, #fff);
}

/* === Подзадачи === */
.task-modal__subtasks {
  padding-top: 16px;
  border-bottom: 1px solid var(--border-table);
}

.task-modal__subtasks-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.task-modal__subtasks-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.task-modal__subtasks-title {
  font-size: 14px;
  font-weight: bold;
  color: var(--text-secondary);
}

.task-modal__subtasks-count {
  font-size: 14px;
  font-weight: bold;
  color: var(--text-secondary);
}

.task-modal__subtasks-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 8px;
}

.task-modal__subtasks-group,
.task-modal__subtasks-group-list {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.task-modal__subtasks-group-header {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px 4px;
}

.task-modal__subtasks-group-title,
.task-modal__subtasks-group-count {
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
}

.task-modal__subtasks-group-count {
  color: var(--text-disabled);
}

.task-modal__subtask-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  padding-inline-start: 32px;
  border-radius: 6px;
  transition: background 0.12s;
}

.task-modal__subtask-row:hover {
  background: var(--table-surface-hover, #f2f7ff);
}

.task-modal__subtask-handle {
  position: absolute;
  inset-inline-start: 8px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  color: var(--text-secondary);
  visibility: hidden;
}

.task-modal__subtask-row:hover > .task-modal__subtask-handle {
  visibility: visible;
}

.task-modal__subtask-row:has(> .task-modal__subtask-handle),
.task-modal__subtask-row:has(> .task-modal__subtask-handle)
  > .task-modal__subtask-info {
  cursor: grab;
}

.task-modal__subtask-row--picked {
  opacity: 0.5;
}

.task-modal > .task-modal__subtask-row[aria-hidden='true'] {
  --kanban-drag-preview-opacity: 0.96;
  background: var(--surface-overlay, #f8f9fd);
  box-shadow: 0 2px 8px rgb(0 0 0 / 18%);
}

.task-modal__subtasks-group--dragging {
  min-height: 36px;
  border-radius: 6px;
}

.task-modal__subtasks-group--target {
  background: var(--table-surface-hover, #f2f7ff);
  outline: 1px solid var(--primary, #5794ff);
}

.task-modal__subtask-info {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  cursor: pointer;
}

.task-modal__subtask-number {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary, var(--text-secondary));
  flex-shrink: 0;
}

.task-modal__subtask-name {
  font-size: 13px;
  color: var(--text-primary, #333);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.12s;
}

.task-modal__subtask-controls {
  cursor: auto;
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  max-width: 50%;
}

.task-modal__subtask-assignees {
  flex: 0 0 auto;
}

.task-modal__subtask-column-badge {
  flex: 0 0 auto;
  max-width: 140px;
}

.task-modal__subtask-column-badge :deep(.badges-text) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-modal__subtask-ctrl {
  display: flex;
  align-items: center;
}

/* === Приоритет (компакт, как в TaskCard) === */
.task-modal__subtask-ctrl :deep(.priority-select__trigger) {
  height: 20px;
  min-width: 20px;
  padding: 0 4px;
  border-radius: 5px;
  background: var(--surface-overlay, #f8f9fd);
  border: none;
  gap: 2px;
  align-items: center;
  overflow: visible;
}

.task-modal__subtask-ctrl
  :deep(.priority-select__trigger .priority-select__badge) {
  display: none;
}

.task-modal__subtask-ctrl
  :deep(.priority-select__trigger .priority-select__clear) {
  display: none;
}

.task-modal__subtask-ctrl :deep(.priority-select__placeholder) {
  font-size: 13px;
  font-weight: 400;
  padding: 0 2px;
  background: none;
  color: var(--text-disabled);
  line-height: 20px;
}

/* === Теги (компакт, как в TaskCard) === */
.task-modal__subtask-ctrl :deep(.tags-select__trigger) {
  height: 20px;
  padding: 0 4px;
  border-radius: 5px;
  background: var(--surface-overlay, #f8f9fd);
  border: none;
  gap: 3px;
  min-height: auto;
}

.task-modal__subtask-ctrl :deep(.tags-select__trigger > .tags-select__badge) {
  padding: 2px 6px 3px;
  font-size: 12px;
  font-weight: 700;
  border-radius: 5px;
}

.task-modal__subtask-ctrl :deep(.tags-select__trigger .tags-select__count) {
  font-size: 12px;
}

.task-modal__subtask-ctrl :deep(.tags-select__clear) {
  display: none;
}

.task-modal__subtask-ctrl :deep(.tags-select__placeholder) {
  font-size: 10px;
  padding: 0;
  background: none;
  color: var(--text-secondary);
}

/* === Дата (компакт, как в TaskCard) === */
.task-modal__subtask-ctrl :deep(.date-picker-yui-kit__header-btn) {
  flex-wrap: nowrap;
  height: 20px;
  padding: 0 6px;
  border-radius: 5px;
  font-size: 11px;
  gap: 4px;
  border: 0.5px solid var(--border-table);
  background: transparent;
  color: var(--text-secondary);
  white-space: nowrap;
}

.task-modal__subtask-ctrl :deep(.date-picker-yui-kit__header-btn > span) {
  white-space: nowrap;
}

.task-modal__subtask-ctrl :deep(.date-picker-yui-kit__header-btn:hover) {
  background: var(--table-surface-hover, #f5f5f5);
}

.task-modal__subtask-ctrl
  :deep(.date-picker-yui-kit__header-btn .icon-yui-kit) {
  width: 12px;
  height: 12px;
}

.task-modal__subtask-ctrl :deep(.date-picker-close-yui-kit) {
  display: none;
}

.task-modal__subtask-ctrl :deep(.date-picker-yui-kit__header-btn__dash) {
  font-size: 11px;
}

/* Календарь попап — не выходит за правый край */
.task-modal__subtask-ctrl :deep(.popover-content) {
  right: 0 !important;
  left: auto !important;
  z-index: 9999;
}

/* Аватарки исполнителей */
.task-modal__subtask-avatars {
  display: flex;
  align-items: center;
  gap: -4px;
}

.task-modal__subtask-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--surface-overlay, #d6e4ff);
  color: var(--text-brand, #407bff);
  font-size: 9px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid var(--surface-overlay, #fff);
  margin-left: -4px;
}

.task-modal__subtask-avatar:first-child {
  margin-left: 0;
}

.task-modal__subtask-avatar-more {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--background-light-color, #f0f0f5);
  color: var(--text-secondary, var(--text-secondary));
  font-size: 9px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid var(--surface-overlay, #fff);
  margin-left: -4px;
}

.task-modal__add-subtask-btn {
  transform: scale(0.75);
  transform-origin: right center;
}
</style>

<!-- Unscoped: разрешаем overflow для дропдаунов подзадач внутри модала -->
<style>
.task-modal--dragging-subtask,
.task-modal--dragging-subtask *,
.task-modal--dragging-subtask::backdrop {
  cursor: grabbing !important;
}

.theme-dark .task-modal__subtask-number {
  color: var(--text-primary, #fff);
}

.theme-dark .task-modal__subtask-ctrl .date-picker-yui-kit__header-btn,
.theme-dark .task-modal__subtask-ctrl .date-picker-yui-kit__header-btn:hover {
  border-color: transparent;
  background: var(--surface-overlay, #373d51);
}

/* Полноэкранная зона загрузки комментария должна перекрывать все поля задачи. */
.task-modal__comments-section:has(.drag-overlay),
.task-modal__right:has(.drag-overlay) {
  position: relative;
  z-index: 10000;
  overflow: visible;
}

/* YCalendar переносит popover прямо в dialog и рассчитывает координаты окна. */
.task-modal > .popover-content {
  position: fixed !important;
  max-inline-size: calc(100dvw - 20px);
  z-index: 9999 !important;
}

/* YTooltip тоже переносится в dialog: его стандартный слой ниже полей дат. */
.task-modal > .tooltip-yui-kit__hint {
  z-index: 1001;
}

/* Список вне прокручиваемой колонки не растягивает её и не уходит под нижнюю панель. */
.task-modal > .board-user-filter__options--fixed {
  box-sizing: border-box;
}

/* Подзадача с открытым дропдауном — поднять z-index */
.task-modal__subtask-row {
  position: relative;
}

.task-modal__subtask-row:has(.priority-select__dropdown),
.task-modal__subtask-row:has(.tags-select__dropdown),
.task-modal__subtask-row:has(.popover-content.popover-show) {
  z-index: 200;
}

/* Открытие списка не меняет границы прокрутки задачи и не сбрасывает scrollTop. */

/* Дропдаун с высоким z-index */
.task-modal__subtask-ctrl .priority-select__dropdown,
.task-modal__subtask-ctrl .tags-select__dropdown {
  z-index: 9999 !important;
}

.task-modal__subtask-ctrl .popover-content {
  z-index: 9999 !important;
}

/* Дропдаун — position absolute, привязка к правому краю */
.task-modal__subtask-ctrl .priority-select__dropdown {
  position: absolute !important;
  top: 100% !important;
  right: 0 !important;
  left: auto !important;
  min-width: 180px;
}

.task-modal__subtask-ctrl .tags-select__dropdown {
  position: absolute !important;
  top: 100% !important;
  right: 0 !important;
  left: auto !important;
  min-width: 200px;
}
</style>
