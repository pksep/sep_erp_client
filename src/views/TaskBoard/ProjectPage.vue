<template>
  <BasePage
    v-if="!props.modalOnly"
    data-testid="ProjectPage"
    :style="{
      '--task-board-sidebar-width': state.isBoardsPanelCollapsed
        ? '64px'
        : '263px'
    }"
    @unmount-support="startThisTour"
  >
    <template #title>{{ projectTitle }}</template>

    <template #default>
      <div
        v-if="state.isInitialLoading"
        aria-label="Загрузка доски"
        class="project-page__initial-skeleton"
        data-testid="ProjectPage-InitialLoader"
        role="status"
      >
        <div aria-hidden="true" class="project-page__initial-filters">
          <YSkeleton class="project-page__initial-search" />
          <YSkeleton class="project-page__initial-settings" />
          <YSkeleton class="project-page__initial-view" />
          <YSkeleton class="project-page__initial-filter" />
          <YSkeleton class="project-page__initial-project" />
        </div>
        <div class="project-page__initial-content">
          <div aria-hidden="true" class="project-page__initial-sidebar">
            <YSkeleton class="project-page__initial-add-board" />
            <YSkeleton
              v-for="index in 3"
              :key="index"
              class="project-page__board-skeleton"
            />
          </div>
          <div class="project-page__initial-columns">
            <BoardLoadingColumn
              v-for="index in 3"
              :key="index"
              class="project-page__initial-column"
            />
          </div>
        </div>
      </div>
      <TaskBoardFilters
        v-else
        v-model:archive="filterState.archive"
        v-model:assignee-ids="filterState.assigneeIds"
        v-model:creator-ids="filterState.creatorIds"
        v-model:date-range="filterState.dateRange"
        v-model:priorities="filterState.priorities"
        v-model:project-id="filterState.projectId"
        v-model:search="filterState.search"
        v-model:show-subtasks="filterState.showSubtasks"
        v-model:tag-ids="filterState.tagIds"
        v-model:view="taskView"
        class="project-page__filters"
        view-tour-id="TaskBoardViewSwitch-Mode"
        :archived-boards="taskBoardStore.boardArchiveMode === 'archived'"
        :can-edit-project="canEditCurrentProject"
        :project-options="projectOptions"
        :tags="projectTags"
        :users="taskUsersOptions"
        @open-project-settings="openProjectSettings"
        @project-change="changeProject"
      />

      <div
        v-if="!state.isInitialLoading"
        class="project-page"
        data-testid="ProjectPage-Main"
      >
        <!-- Правая панель (позже будет канбан) -->
        <div
          class="project-page__content-wrap"
          :class="{
            'project-page__content-wrap--collapsed':
              state.isBoardsPanelCollapsed
          }"
        >
          <button
            aria-label="Свернуть или развернуть панель досок"
            class="project-page__collapse-button"
            data-tour-id="ProjectPage-ToggleBoardsPanel"
            type="button"
            @click="toggleBoardsPanel"
          >
            <YIcon
              :name="
                state.isBoardsPanelCollapsed ? 'chevron-right' : 'chevron-left'
              "
              :width="14"
            />
          </button>

          <div
            class="project-page__content"
            :class="{
              'project-page__content--collapsed': state.isBoardsPanelCollapsed
            }"
          >
            <!-- Кнопка добавить доску -->
            <div
              v-if="taskBoardStore.boardArchiveMode === 'active'"
              class="project-page__toolbar"
              :class="{
                'project-page__toolbar--collapsed': state.isBoardsPanelCollapsed
              }"
            >
              <YButton
                v-permission-disabled="PROJECTS_PERMISSIONS.create"
                class="project-page__add-board-button"
                data-testid="ProjectPage-AddBoardBtn"
                data-tour-id="ProjectPage-AddBoard"
                size="small"
                type="primary"
                :class="{
                  'project-page__add-board-button--collapsed':
                    state.isBoardsPanelCollapsed
                }"
                @click="openCreateBoard"
              >
                <template v-slot:left-icon>
                  <YIcon height="16" name="plus" width="16" />
                </template>
                <span v-if="!state.isBoardsPanelCollapsed">Добавить доску</span>
              </YButton>
            </div>

            <!-- Список досок -->
            <div
              ref="boardsListRef"
              class="project-page__boards"
              data-testid="ProjectPage-Boards"
              :data-tour-id="
                boards.length ? 'ProjectPage-BoardList' : undefined
              "
              @scroll.passive="handleBoardsScroll"
            >
              <button
                v-if="taskBoardStore.boardArchiveMode === 'archived'"
                aria-label="Все архивные задачи"
                class="board-item board-item--overview"
                data-testid="ProjectPage-ArchiveOverview"
                data-tour-id="ProjectPage-ArchiveOverview"
                title="Все архивные задачи"
                type="button"
                :aria-pressed="isArchiveOverview"
                :class="{
                  'board-item--active': isArchiveOverview,
                  'board-item--collapsed': state.isBoardsPanelCollapsed
                }"
                @click="selectBoard(null)"
              >
                <span class="board-item__header">
                  <span class="board-item__avatar"
                    ><YIcon name="archive" :height="16" :width="16"
                  /></span>
                  <span
                    v-if="!state.isBoardsPanelCollapsed"
                    class="board-item__title"
                    >Все архивные задачи</span
                  >
                </span>
              </button>
              <div
                v-for="(board, idx) in boards"
                :key="board.id"
                class="board-item"
                data-testid="ProjectPage-BoardItem"
                :class="{
                  'board-item--collapsed': state.isBoardsPanelCollapsed,
                  'board-item--active': selectedBoardId === board.id,
                  'board-item--drag-over': state.boardDropIndex === idx
                }"
                :data-tour-id="
                  selectedBoardId === board.id && !state.isBoardsPanelCollapsed
                    ? 'ProjectPage-SelectedBoard'
                    : undefined
                "
                :draggable="
                  !state.isBoardsPanelCollapsed &&
                  canUpdateProjects &&
                  taskBoardStore.boardArchiveMode !== 'archived'
                "
                @click="selectBoard(board.id)"
                @dragend="onBoardDragEnd"
                @dragleave="onBoardDragLeave"
                @dragover.prevent="onBoardDragOver(idx)"
                @dragstart.stop="onBoardDragStart(idx, $event)"
                @drop.prevent="onBoardDrop(idx)"
              >
                <div class="board-item__header">
                  <div class="board-item__avatar">
                    {{ getInitials(board.title) }}
                  </div>
                  <template v-if="!state.isBoardsPanelCollapsed">
                    <span class="board-item__title">{{ board.title }}</span>
                    <button
                      v-permission-disabled="PROJECTS_PERMISSIONS.update"
                      class="board-item__menu-btn"
                      data-testid="ProjectPage-BoardEdit"
                      @click.stop="openEditBoard(board)"
                    >
                      <YIcon
                        color="var(--text-secondary)"
                        name="editing"
                        :height="16"
                        :width="16"
                      />
                    </button>
                  </template>
                </div>
                <div
                  v-if="!state.isBoardsPanelCollapsed"
                  class="board-item__footer"
                >
                  <span class="board-item__date">{{
                    getBoardPeriod(board)
                  }}</span>
                  <span class="board-item__tasks"
                    >{{ board.tasksCount }} задач</span
                  >
                </div>
              </div>

              <YSkeleton
                v-for="index in boardSkeletonCount"
                :key="`board-skeleton-${index}`"
                class="project-page__board-skeleton"
              />

              <!-- Пустое состояние -->
            </div>

            <YButton
              class="project-page__archive-boards"
              data-testid="ProjectPage-ArchiveBoardsBtn"
              data-tour-id="ProjectPage-BoardArchive"
              size="small"
              type="secondary"
              :aria-pressed="taskBoardStore.boardArchiveMode === 'archived'"
              :disabled="state.isBoardLoading"
              @click="toggleArchivedBoards"
            >
              <template #left-icon>
                <YIcon
                  :height="16"
                  :name="
                    taskBoardStore.boardArchiveMode === 'archived'
                      ? 'project'
                      : 'archive'
                  "
                  :viewBox="
                    taskBoardStore.boardArchiveMode === 'archived'
                      ? '0 0 24 24'
                      : '0 0 16 16'
                  "
                  :width="16"
                />
              </template>
              <span v-if="!state.isBoardsPanelCollapsed">{{
                taskBoardStore.boardArchiveMode === 'archived'
                  ? 'Активные доски'
                  : 'Архивные доски'
              }}</span>
            </YButton>
          </div>
        </div>

        <!-- Ареа колонок -->
        <div
          ref="columnsRef"
          class="project-page__columns kanban-scroll"
          data-testid="ProjectPage-Columns"
          :aria-busy="state.isBoardLoading"
          :class="{ 'project-page__columns--list': taskView === 'list' }"
          :data-view="taskView"
          @dragend.capture="stopDragScroll"
          @dragleave="handleDragLeave"
          @dragover.capture="updateDragScroll($event.clientX, $event.clientY)"
          @drop.capture="stopDragScroll"
          @scroll.passive="handleTaskListScroll"
          @wheel.capture="handleColumnsWheel"
        >
          <div
            v-if="state.isBoardLoading"
            class="project-page__board-skeletons"
            data-testid="ProjectPage-BoardLoader"
            role="status"
          >
            <BoardLoadingColumn
              v-for="index in 3"
              :key="index"
              class="project-page__board-column-skeleton"
            />
          </div>
          <div
            v-if="
              !state.isBoardLoading &&
              (isArchiveOverview ? !boardColumns.length : !boards.length)
            "
            class="project-page__empty"
            data-testid="ProjectPage-Empty"
            role="status"
          >
            <span aria-hidden="true" class="project-page__empty-icon">
              <YIcon height="40" name="project" width="40" />
            </span>
            <h2 class="project-page__empty-title">
              {{
                isArchiveOverview
                  ? taskBoardStore.archiveOverviewError || 'Нет архивных задач'
                  : 'Проект пустой'
              }}
            </h2>
            <YButton
              v-if="isArchiveOverview && taskBoardStore.archiveOverviewError"
              size="small"
              type="secondary"
              @click="selectBoard(null)"
              >Повторить</YButton
            >
            <p
              v-if="!isArchiveOverview"
              class="project-page__empty-description"
            >
              Кнопка «Добавить доску» открывает форму создания первой доски.
            </p>
          </div>

          <!-- Колонка -->
          <KanbanColumn
            v-for="col in boardColumns"
            v-show="!state.isBoardLoading"
            :key="col.id"
            class="board-column"
            data-testid="ProjectPage-Column"
            :class="{
              'board-column--list': taskView === 'list',
              'board-column--collapsed':
                taskView === 'list' && collapsedColumnIds.has(col.id),
              'board-column--dragging': state.draggedId === col.id,
              'board-column--drag-over':
                state.dragOverId === col.id && state.draggedId !== col.id
            }"
            :data-task-column-id="col.id"
            :draggable="state.canDrag && canUpdateProjects"
            :style="{
              '--column-color': col.color || 'transparent',
              '--column-header-background': getColumnHeaderBackground(col.color)
            }"
            @dragend="onDragEnd"
            @dragover.prevent="onDragOver(col.id)"
            @dragstart="onDragStart(col.id, $event)"
            @drop.prevent="onDrop(col.id)"
          >
            <KanbanColumnHeader
              class="board-column__header"
              :count="getColumnDisplayCount(col.id)"
              :data-tour-id="
                state.isBoardLoading ? undefined : 'ProjectPage-ColumnHeader'
              "
              :draggable="taskView === 'list' && canUpdateProjects"
              :editing="state.editingColumnId === col.id"
              :style="
                taskView === 'cards' && col.color
                  ? { borderBottom: `3px solid ${col.color}` }
                  : {}
              "
              :title="getColumnLabel(col)"
              @dragover.prevent="
                taskView === 'list' &&
                  onTaskDragOverBody(
                    col.id,
                    $event.clientY,
                    $event.currentTarget as HTMLElement
                  )
              "
              @drop.stop.prevent="
                state.draggedTask ? onTaskDrop(col.id) : onDrop(col.id)
              "
              @title-click="
                canUpdateProjects && (state.editingColumnId = col.id)
              "
            >
              <template #leading>
                <button
                  v-if="taskView === 'list'"
                  class="board-column__collapse"
                  type="button"
                  :aria-controls="`task-column-${col.id}`"
                  :aria-expanded="!collapsedColumnIds.has(col.id)"
                  :aria-label="`${collapsedColumnIds.has(col.id) ? 'Развернуть' : 'Свернуть'} колонку ${col.title}`"
                  :data-testid="`ProjectPage-ColumnToggle-${col.id}`"
                  :data-tour-id="
                    state.isBoardLoading
                      ? undefined
                      : 'ProjectPage-ToggleColumn'
                  "
                  @click.stop="toggleTaskColumn(col.id)"
                >
                  <YIcon name="chevron-right" :height="16" :width="16" />
                </button>
                <!-- Иконка перетаскивания -->
                <YIcon
                  v-else
                  class="board-column__drag"
                  name="move"
                  :height="24"
                  :width="24"
                  @mousedown="state.canDrag = true"
                  @mouseup="state.canDrag = false"
                />
              </template>
              <template #editor>
                <input
                  ref="editColumnInput"
                  class="board-column__title-input"
                  :value="col.title"
                  @blur="
                    saveColumnTitle(
                      col.id,
                      ($event.target as HTMLInputElement).value
                    )
                  "
                  @click.stop
                  @keydown.enter="($event.target as HTMLInputElement).blur()"
                />
              </template>
              <template #title>
                <YTooltip
                  v-permission-disabled="PROJECTS_PERMISSIONS.update"
                  class="board-column__title-tooltip"
                  position="bottom-center"
                  type="white"
                  :hint="getColumnLabel(col)"
                >
                  <p
                    class="board-column__title"
                    @click="
                      canUpdateProjects && (state.editingColumnId = col.id)
                    "
                  >
                    {{ getColumnLabel(col) }}
                  </p>
                </YTooltip>
              </template>
              <!-- Кнопки справа -->
              <template #actions>
                <div
                  v-if="filterState.archive !== 'archived'"
                  class="board-column__actions"
                >
                  <button
                    class="board-column__action-btn"
                    data-testid="ProjectPage-ColumnMenu"
                    :data-tour-id="
                      state.isBoardLoading
                        ? undefined
                        : 'ProjectPage-ColumnMenu'
                    "
                    @click.stop="toggleColumnMenu(col.id, $event)"
                  >
                    <YIcon name="more-vertical" :height="16" :width="16" />
                  </button>
                  <button
                    class="board-column__action-btn"
                    data-testid="ProjectPage-ColumnAdd"
                    :data-tour-id="
                      state.isBoardLoading ? undefined : 'ProjectPage-AddTask'
                    "
                    :disabled="!canCreateInColumn(col.id)"
                    @click.stop="openCreateTask(col.id)"
                  >
                    <YIcon name="plus" :height="16" :width="16" />
                  </button>
                </div>
              </template>
            </KanbanColumnHeader>

            <!-- Popover настройки колонки -->
            <KanbanColumnSettings
              v-if="state.columnMenuId === col.id"
              data-testid="ProjectPage-ColumnPopover"
              :color="col.color"
              :disabled="!canUpdateProjects"
              @color="value => setColumnColor(col.id, value)"
            >
              <hr class="column-popover__divider" />
              <DeleteButton
                v-permission-disabled="PROJECTS_PERMISSIONS.archive"
                data-testid="ProjectPage-ColumnDelete"
                @click="askDeleteColumn(col.id, col.title)"
              />
            </KanbanColumnSettings>

            <!-- Карточки задач -->
            <KanbanColumnBody
              v-show="taskView !== 'list' || !collapsedColumnIds.has(col.id)"
              :id="`task-column-${col.id}`"
              :ref="element => setColumnBodyRef(col.id, element)"
              class="board-column__body"
              :class="{
                'board-column__body--drag-over':
                  state.taskDragOverColumnId === col.id
              }"
              :data-column-id="col.id"
              @dragleave="onTaskDragLeave(col.id, $event)"
              @dragover.prevent="
                onTaskDragOverBody(
                  col.id,
                  $event.clientY,
                  $event.currentTarget as HTMLElement
                )
              "
              @drop.prevent="onTaskDrop(col.id)"
              @scroll.passive="handleColumnScroll(col.id, $event)"
            >
              <div
                v-for="task in getVisibleColumnTasks(col.id)"
                :key="task.id"
                class="task-card-wrapper"
                :class="{
                  'task-card-wrapper--drop-before':
                    state.taskDropTarget?.columnId === col.id &&
                    state.taskDropTarget?.taskId === task.id &&
                    state.taskDropTarget?.position === 'before',
                  'task-card-wrapper--drop-after':
                    state.taskDropTarget?.columnId === col.id &&
                    state.taskDropTarget?.taskId === task.id &&
                    state.taskDropTarget?.position === 'after'
                }"
                :data-task-id="task.id"
                @dragover.prevent.stop="
                  onTaskDragOverCard(
                    col.id,
                    task.id,
                    $event.clientY,
                    $event.currentTarget as HTMLElement
                  )
                "
              >
                <TaskCard
                  draggable="false"
                  :comment-counter="commentCounters.taskCounter(task.id)"
                  :data-tour-id="
                    state.isBoardLoading ||
                    (taskView === 'list' && collapsedColumnIds.has(col.id))
                      ? undefined
                      : 'TaskCard-Preview'
                  "
                  :prefix="projectPrefix"
                  :read-only="filterState.archive === 'archived'"
                  :subtask-counter="subtaskCounters[task.id]"
                  :tag-options="tagOptions"
                  :task="task"
                  :task-permissions="selectedBoardTaskPermissions"
                  :users="taskUsersOptions"
                  :view="taskView"
                  @click="openEditTask(task)"
                  @dragstart.stop.prevent
                  @pointerdown="
                    canUpdateProjects &&
                      taskPointerDrag.start($event, () => onTaskDragStart(task))
                  "
                  @update:assignee-ids="
                    val => handleTaskFieldUpdate(task.id, 'assigneeIds', val)
                  "
                  @update:due-date="
                    val => handleTaskFieldUpdate(task.id, 'dueDate', val)
                  "
                  @update:priority="
                    val => handleTaskFieldUpdate(task.id, 'priority', val)
                  "
                  @update:tags="
                    val => handleTaskFieldUpdate(task.id, 'tags', val)
                  "
                />
              </div>
              <YSkeleton
                v-for="index in getColumnSkeletonCount(col.id)"
                :key="`task-skeleton-${col.id}-${index}`"
                class="board-column__task-skeleton"
              />
              <YButton
                v-if="getColumnPageState(col.id)?.error"
                type="outline"
                :data-testid="`ProjectPage-ColumnRetry-${col.id}`"
                @click="retryColumnLoading(col.id)"
                >Повторить загрузку задач</YButton
              >
            </KanbanColumnBody>
          </KanbanColumn>

          <!-- Плашка добавления колонки -->
          <KanbanColumn
            v-if="
              !state.isBoardLoading &&
              selectedBoardId &&
              filterState.archive !== 'archived'
            "
            class="board-column board-column--add"
          >
            <!-- Режим ввода названия -->
            <input
              v-if="state.isAddingColumn"
              ref="addColumnInput"
              v-model="state.newColumnTitle"
              class="board-column__add-input"
              data-testid="ProjectPage-AddColumnInput"
              placeholder="Название колонки"
              @blur="cancelAddColumn"
              @keydown.enter.prevent="confirmAddColumn"
              @keydown.esc="cancelAddColumn"
            />
            <!-- Режим кнопки -->
            <button
              v-else
              v-permission-disabled="PROJECTS_PERMISSIONS.create"
              class="board-column__add-btn"
              data-testid="ProjectPage-AddColumn"
              data-tour-id="ProjectPage-AddColumn"
              @click="openAddColumn"
            >
              <YIcon
                class="board-column__add-icon"
                name="plus"
                :height="16"
                :width="16"
              />
              <span>Добавить колонку</span>
            </button>
          </KanbanColumn>
        </div>
      </div>
    </template>
  </BasePage>

  <!-- ModalConfirm удаления колонки -->
  <ModalConfirm
    data-testid="ProjectPage-DeleteColumnConfirm"
    :open="state.isDeleteColumnConfirmOpen"
    @unmount-close="state.isDeleteColumnConfirmOpen = false"
    @unmount-confirm="confirmDeleteColumn"
  >
    <template #title>Архивирование колонки</template>
    Перенести колонку «{{ state.deletingColumnTitle }}» в архив?
  </ModalConfirm>

  <!-- ModalConfirm удаления задачи -->
  <ModalConfirm
    data-testid="ProjectPage-DeleteTaskConfirm"
    :open="state.isDeleteTaskConfirmOpen"
    @unmount-close="state.isDeleteTaskConfirmOpen = false"
    @unmount-confirm="confirmDeleteTask"
  >
    <template #title>Архивирование задачи</template>
    Перенести задачу №{{ state.deletingTaskNumber }} в архив?
  </ModalConfirm>

  <ModalConfirm
    data-testid="ProjectPage-DetachTaskConfirm"
    :open="state.isDetachTaskConfirmOpen"
    @unmount-close="closeDetachTaskConfirm"
    @unmount-confirm="confirmDetachTask"
  >
    <template #title>Открепить Задачу</template>
    Открепить задачу от родительской? После открепления подзадача станет
    самостоятельной задачей.
  </ModalConfirm>
  <ModalBoard
    data-testid="ProjectPage-CreateBoardModal"
    :is-saving="state.isBoardSaving"
    :open="state.isCreateModalOpen"
    :users-options="taskUsersOptions"
    @unmount-close="state.isCreateModalOpen = false"
    @unmount-save="handleCreateBoard"
  />

  <ModalProject
    data-testid="ProjectPage-ProjectSettingsModal"
    :is-saving="state.isProjectSaving"
    :open="
      state.isProjectSettingsOpen &&
      canEditCurrentProject &&
      permissionsStore.canRequirement(PROJECTS_PERMISSIONS.update)
    "
    :project="currentProject"
    :users-options="usersOptions"
    @unmount-close="closeProjectSettings"
    @unmount-delete="handleDeleteProject"
    @unmount-save="handleSaveProject"
  />

  <!-- Модал редактирования доски -->
  <ModalBoard
    data-testid="ProjectPage-EditBoardModal"
    :board="state.editingBoard"
    :is-saving="state.isBoardSaving"
    :open="state.isEditModalOpen"
    :users-options="taskUsersOptions"
    @unmount-close="closeEditModal"
    @unmount-delete="handleDeleteBoard"
    @unmount-restore="handleRestoreBoard"
    @unmount-save="handleUpdateBoard"
  />

  <!-- Модал создания/редактирования задачи -->
  <ModalTask
    ref="taskModalRef"
    data-testid="ProjectPage-CreateTaskModal"
    draft-kind="task"
    :all-tasks="tasks"
    :board-archived="isTaskBoardArchived(state.taskBoardId)"
    :board-id="state.taskBoardId"
    :column-id="state.taskColumnId"
    :columns="taskBoardStore.columns"
    :draft-parent-task-id="state.pendingParentTaskId"
    :is-saving="state.isTaskSaving"
    :open="state.isTaskModalOpen"
    :prefix="projectPrefix"
    :project-id="state.taskProjectId"
    :show-open-on-board="props.modalOnly"
    :tag-options="projectTags"
    :task="state.editingTask"
    :task-attribute-definitions="taskAttributeDefinitions"
    :task-permissions="taskBoardStore.taskPermissions"
    :users="taskUsersOptions"
    @change-parent="requestTaskParentChange"
    @create-subtask="createSubtask"
    @location-saved="syncOpenTaskColumn"
    @open-on-board="openTaskOnBoard"
    @open-parent="openParentTask"
    @open-subtask="openSubtask"
    @unmount-close="closeTaskModal"
    @unmount-delete="askDeleteTask"
    @unmount-restore="handleRestoreTask"
    @unmount-save="handleCreateTask"
    @update-subtask="updateSubtaskField"
  />

  <!-- Модал подзадачи (открывается поверх родительского) -->
  <ModalTask
    ref="subtaskModalRef"
    data-testid="ProjectPage-SubtaskModal"
    draft-kind="subtask"
    :all-tasks="tasks"
    :board-archived="isTaskBoardArchived(state.subtaskBoardId)"
    :board-id="state.subtaskBoardId"
    :column-id="state.subtaskColumnId"
    :columns="taskBoardStore.columns"
    :draft-parent-task-id="state.pendingParentTaskId"
    :is-saving="state.isSubtaskSaving"
    :open="state.isSubtaskModalOpen"
    :prefix="projectPrefix"
    :project-id="state.subtaskProjectId"
    :show-open-on-board="props.modalOnly"
    :tag-options="projectTags"
    :task="state.subtaskEditingTask"
    :task-attribute-definitions="taskAttributeDefinitions"
    :task-permissions="taskBoardStore.taskPermissions"
    :users="taskUsersOptions"
    @change-parent="requestTaskParentChange"
    @create-subtask="createSubtask"
    @location-saved="syncOpenTaskColumn"
    @open-on-board="openTaskOnBoard"
    @open-parent="openParentTask"
    @open-subtask="openSubtask"
    @unmount-close="closeSubtaskModal"
    @unmount-delete="askDeleteTask"
    @unmount-restore="handleRestoreTask"
    @unmount-save="handleSaveSubtask"
    @update-subtask="updateSubtaskField"
  />
</template>

<script setup lang="ts">
import {
  useKanbanDragScroll,
  KanbanColumn,
  KanbanColumnHeader,
  KanbanColumnSettings,
  KanbanColumnBody,
  resolveKanbanElement
} from '@pksep/erp-widgets';
import '@pksep/erp-widgets/styles';
import { useTour } from '@/extensions/use-tour';
import { projectPageTour } from './project-page.tour';
import useBoardApi from '@/api/board';
import {
  reactive,
  ref,
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  watch
} from 'vue';
import { storeToRefs } from 'pinia';
import { usePageTitle } from '@/extensions/use-page-title';
import { getColumnHeaderBackground } from './utils/column-colors';
import {
  onBeforeRouteLeave,
  onBeforeRouteUpdate,
  useRoute,
  useRouter
} from 'vue-router';
import type { ITaskModalHandle } from './interface/task-autosave';
import type { IProjectPageProps } from './interface/projects-view';
import type { TTaskBoardView } from './interface/task-board-view';
import type {
  ITaskModalLocationContext,
  ITaskModalOpenOptions
} from './interface/task-modal';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalBoard from '@/views/TaskBoard/ModalBoard.vue';
import {
  canCreateProjectTask,
  canMoveProjectTask,
  getProjectTaskRoles,
  getTaskPermissionsForBoard
} from './utils/project-task-permissions';
import type { IBoardForm } from './interface/board-modal';
import ModalProject from '@/views/TaskBoard/ModalProject.vue';
import ModalTask, {
  type ITaskSavePayload
} from '@/views/TaskBoard/ModalTask.vue';
import { useTaskCommentCountersStore } from '@/stores/task-comment-counters';
import TaskCard from '@/views/TaskBoard/TaskCard.vue';
import BoardLoadingColumn from '@/views/TaskBoard/BoardLoadingColumn.vue';
import TaskBoardFilters from '@/views/TaskBoard/TaskBoardFilters.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import DeleteButton from '@/components/UI/DeleteButton.vue';
import { useBoardNotifications } from '@/views/TaskBoard/composables/useBoardNotifications';
import { useBoardSocket } from '@/views/TaskBoard/composables/useBoardSocket';
import { useBoardConnectionNotification } from '@/views/TaskBoard/composables/useBoardConnectionNotification';
import { useTaskPointerDrag } from '@/views/TaskBoard/composables/useTaskPointerDrag';
import {
  deleteTaskDraft,
  ITaskDraftContext
} from '@/views/TaskBoard/composables/useTaskDrafts';
import { useTaskBoardStore } from '@/stores/task-board';
import type {
  ITaskBoardBoard,
  ITaskBoardColumn,
  ITaskBoardTask,
  ITaskFormPayload
} from '@/stores/interface/task-board';
import {
  type IBoardProjectForm,
  useTaskBoardProjectsStore
} from '@/stores/task-board-projects';
import { useTaskActivityStore } from '@/stores/task-activity';
import { usePermissionsStore } from '@/stores/permissions';
import type { ITaskBoardFilterValues } from '@/views/TaskBoard/interface/task-filters';
import type { ITaskCardSubtaskCounter } from './interface/task-card';
import { getOptionalTimeForRequest } from '@/utils/date/default-date';
import { matchesTaskDateRange } from './utils/task-date-filter';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import type {
  IBoardTaskLookup,
  ITaskBoardQueryFilters
} from '@/views/TaskBoard/interface/board-pagination';

const props = withDefaults(defineProps<IProjectPageProps>(), {
  modalOnly: false
});

const emit = defineEmits<{ taskOpened: [taskId: number] }>();

const taskBoardStore = useTaskBoardStore();
const taskBoardProjectsStore = useTaskBoardProjectsStore();
const activityStore = useTaskActivityStore();
const commentCounters = useTaskCommentCountersStore();
const permissionsStore = usePermissionsStore();
const {
  boards,
  isArchiveOverview,
  selectedBoardId,
  tasks,
  projectPrefix,
  projectTags,
  taskAttributeDefinitions,
  usersOptions,
  boardsHasMore,
  boardsLoading,
  columnPageStates
} = storeToRefs(taskBoardStore);
const selectedBoardTaskPermissions = computed(() =>
  getTaskPermissionsForBoard(
    taskBoardStore.taskPermissions,
    selectedBoardId.value
  )
);
const { projects } = storeToRefs(taskBoardProjectsStore);
const { showError, showSuccess, showWarning, showWarnings } =
  useBoardNotifications();

const route = useRoute();
const router = useRouter();
const boardLinkApi = useBoardApi();
const isResolvingBoardLink = ref(false);
let boardLinkRequestId = 0;
const taskModalRef = ref<ITaskModalHandle | null>(null);
const subtaskModalRef = ref<ITaskModalHandle | null>(null);
let taskOpenRequestId = 0;
let pendingTaskOpenId: number | null = null;

/** Смена страницы или задачи не уничтожает последние введённые символы. */
const flushOpenTaskChanges = async (): Promise<boolean> => {
  const results = await Promise.all([
    state.isTaskModalOpen ? taskModalRef.value?.flushChanges() : true,
    state.isSubtaskModalOpen ? subtaskModalRef.value?.flushChanges() : true
  ]);
  return results.every(result => result !== false);
};
onBeforeRouteLeave(flushOpenTaskChanges);
onBeforeRouteUpdate((to, from) => {
  // Запись ссылки уже открытой карточки не должна повторно сохранять/открывать её.
  if (
    to.params.id === from.params.id &&
    Number(to.query.task) === getOpenTaskId()
  )
    return true;
  return flushOpenTaskChanges();
});

const projectId = computed<number>(() =>
  props.modalOnly ? Number(props.modalProjectId) : Number(route.params.id)
);
const currentProject = computed(() =>
  projects.value.find(project => project.id === projectId.value)
);
const taskUsersOptions = computed(() => {
  const memberIds = new Set(currentProject.value?.membersIds || []);
  return usersOptions.value.filter(user => memberIds.has(user.key));
});
const projectTitle = computed(
  () => currentProject.value?.title || (route.query.title as string) || 'Проект'
);

usePageTitle(() => {
  if (props.modalOnly) return null;
  const board = boards.value.find(item => item.id === selectedBoardId.value);

  return board ? `${projectTitle.value} / ${board.title}` : projectTitle.value;
});

const projectOptions = computed(() => {
  const options = projects.value.map(project => ({
    key: String(project.id),
    value: project.title
  }));

  // Даже при временной ошибке списка текущий проект остаётся выбранным.
  const currentKey = String(projectId.value);
  if (!options.some(option => option.key === currentKey)) {
    options.unshift({
      key: currentKey,
      value: (route.query.title as string) || 'Проект'
    });
  }

  return options;
});
const canEditCurrentProject = computed(
  () =>
    !!taskBoardProjectsStore.currentBoardUserId &&
    Number(taskBoardProjectsStore.currentBoardUserId) ===
      Number(currentProject.value?.createdById) &&
    permissionsStore.canRequirement(PROJECTS_PERMISSIONS.update)
);

/** Разрешает операции drag-and-drop только роли с правом изменения проектов. */
const canUpdateProjects = computed(
  () =>
    permissionsStore.canRequirement(PROJECTS_PERMISSIONS.update) &&
    filterState.archive !== 'archived'
);

const filterState = reactive<ITaskBoardFilterValues>({
  dateRange: { start: null, end: null },
  archive: 'active',
  search: '',
  projectId: String(projectId.value),
  assigneeIds: [],
  creatorIds: [],
  priorities: [],
  tagIds: [],
  showSubtasks: false
});

/** Один период: начало работ от первого дня, исполнение до конца последнего дня. */
const taskDateFilters = computed<
  Pick<ITaskBoardQueryFilters, 'startDateFrom' | 'dueDateTo'>
>(() => {
  const range = getOptionalTimeForRequest(filterState.dateRange);

  return {
    startDateFrom: filterState.dateRange.start
      ? range?.start?.toISOString()
      : undefined,
    dueDateTo: filterState.dateRange.end ? range?.end?.toISOString() : undefined
  };
});

/** Собирает единый снимок фильтров для первой и всех последующих страниц. */
const getTaskQueryFilters = (): ITaskBoardQueryFilters => ({
  ...taskDateFilters.value,
  archive: filterState.archive,
  search: filterState.search,
  assigneeIds: [...filterState.assigneeIds],
  creatorIds: [...filterState.creatorIds],
  priorities: [...filterState.priorities],
  tagIds: [...filterState.tagIds],
  includeSubtasks: filterState.showSubtasks
});

/**
 * Показывает ошибку открытия проекта и возвращает пользователя на безопасный
 * предыдущий маршрут без сброса ERP-авторизации.
 * @param message Сообщение о причине невозможности открыть проект.
 */
const leaveUnavailableProject = async (message: string): Promise<void> => {
  // Очищаем частично загруженные данные, чтобы они не попали в следующий проект.
  taskBoardStore.resetProjectState();
  // Уведомление хранится глобально и останется видимым после смены маршрута.
  showError(message);

  if (props.modalOnly) {
    // Ошибка карточки не уводит пользователя с диаграммы и её текущего отбора.
    await replaceTaskQuery(null);
    return;
  }

  // Vue Router хранит предыдущий внутренний URL в состоянии браузерной истории.
  const previousRoute = router.options.history.state.back;
  const canReturnToPreviousRoute =
    typeof previousRoute === 'string' &&
    previousRoute.length > 0 &&
    previousRoute !== route.fullPath;

  try {
    // Заменяем нерабочий маршрут, чтобы кнопка «Назад» не открыла его повторно.
    await router.replace(
      canReturnToPreviousRoute ? previousRoute : { name: 'main' }
    );
  } catch {
    // При поврежденной истории остается гарантированный маршрут главной страницы.
    await router.replace({ name: 'main' });
  }
};

/** Читает ID карточки одинаково для страницы проекта и окна поверх диаграммы. */
const getRouteTaskId = (): number | null => {
  const rawTaskId = Array.isArray(route.query.task)
    ? route.query.task[0]
    : route.query.task;
  const taskId = Number(rawTaskId);

  return Number.isInteger(taskId) && taskId > 0 ? taskId : null;
};

/** Читает только один положительный ID доски из адреса страницы. */
const getRouteBoardId = (): number | null => {
  const value = route.query.board;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;

  const id = Number(value);

  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

/** Ссылка всегда описывает показанную доску, сохраняя задачу и остальные параметры. */
const replaceBoardQuery = async (): Promise<void> => {
  if (props.modalOnly || state.isInitialLoading || isResolvingBoardLink.value) {
    return;
  }
  const board = isArchiveOverview.value
    ? 'archive'
    : selectedBoardId.value?.toString();
  if (route.query.board === board) return;

  const query = { ...route.query };
  if (board) query.board = board;
  else delete query.board;

  await router.replace({ query });
};

/** Открывает доступную доску из ссылки, включая архив и следующие страницы списка. */
const openBoardFromRoute = async (): Promise<void> => {
  if (props.modalOnly || route.query.board === undefined) return;

  if (route.query.board === 'archive') {
    if (taskBoardStore.boardArchiveMode === 'active')
      await toggleArchivedBoards();
    else if (!isArchiveOverview.value) await selectBoard(null);

    return;
  }

  const id = getRouteBoardId();
  if (!id) {
    showWarning('Не удалось открыть доску: неверный адрес.');

    return;
  }
  if (id === selectedBoardId.value) return;

  const requestId = ++boardLinkRequestId;
  const targetProjectId = projectId.value;
  /** Не позволяет запоздалой ссылке переключить уже другой проект или доску. */
  const isCurrent = (): boolean =>
    requestId === boardLinkRequestId &&
    targetProjectId === projectId.value &&
    id === getRouteBoardId();

  isResolvingBoardLink.value = true;
  try {
    if (!boards.value.some(board => board.id === id)) {
      // Точечное чтение проверяет права на сервере и сообщает архивность доски.
      const result = await boardLinkApi.fetchBoard(id);
      if (!isCurrent()) return;
      if (!result.ok || Number(result.data?.projectId) !== targetProjectId) {
        showWarning(
          'Доска из ссылки недоступна или не относится к этому проекту.'
        );

        return;
      }

      const mode = result.data.deletedAt ? 'archived' : 'active';
      if (taskBoardStore.boardArchiveMode !== mode) {
        filterState.archive = mode;
        const archiveResult = await taskBoardStore.setBoardArchiveMode(
          mode,
          false
        );
        if (!isCurrent()) return;
        if (!archiveResult.ok) {
          showError(archiveResult.message);

          return;
        }
      }

      // Не добавляем одиночную доску в список, чтобы не нарушить offset пагинации.
      const listResult = await taskBoardStore.loadAllBoards();
      if (!isCurrent()) return;
      if (!listResult.ok) {
        showError(listResult.message);

        return;
      }
    }

    if (!boards.value.some(board => board.id === id)) {
      showWarning('Доска из ссылки недоступна.');

      return;
    }

    await selectBoard(id);
  } finally {
    if (requestId === boardLinkRequestId) isResolvingBoardLink.value = false;
  }
};

let taskLinkRequestId = 0;

const addColumnInput = ref<HTMLInputElement | null>(null);
const editColumnInput = ref<HTMLInputElement | null>(null);
const columnsRef = ref<HTMLElement | null>(null);
const boardsListRef = ref<HTMLElement | null>(null);
const columnBodyElements = new Map<number, HTMLElement>();
const taskView = ref<TTaskBoardView>('cards');
const collapsedColumnIds = reactive(new Set<number>());
const fillingColumns = new Set<number>();
let fillingBoards = false;
const columnCapacities = reactive<Record<number, number>>({});
const boardCapacity = ref(1);
let viewportResizeObserver: ResizeObserver | null = null;
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

const state = reactive({
  isInitialLoading: true,
  isBoardLoading: false,
  isProjectSettingsOpen: false,
  isProjectSaving: false,
  isCreateModalOpen: false,
  isEditModalOpen: false,
  isBoardSaving: false,
  isAddingColumn: false,
  newColumnTitle: '',
  canDrag: false,
  draggedId: null as number | null,
  dragOverId: null as number | null,
  columnMenuId: null as number | null,
  editingColumnId: null as number | null,
  isDeleteColumnConfirmOpen: false,
  deletingColumnId: null as number | null,
  deletingColumnTitle: '',
  isTaskModalOpen: false,
  isTaskSaving: false,
  taskProjectId: null as number | null,
  taskBoardId: null as number | null,
  taskColumnId: null as number | null,
  editingTask: null as ITaskBoardTask | null,
  pendingParentTaskId: null as number | null,
  // Стек подзадач — второй модал поверх родительского
  isSubtaskModalOpen: false,
  isSubtaskSaving: false,
  subtaskProjectId: null as number | null,
  subtaskBoardId: null as number | null,
  subtaskColumnId: null as number | null,
  subtaskEditingTask: null as ITaskBoardTask | null,
  isDeleteTaskConfirmOpen: false,
  deletingTaskNumber: null as number | null,
  isDetachTaskConfirmOpen: false,
  detachingTaskId: null as number | null,
  draggedTask: null as ITaskBoardTask | null,
  taskDragOverColumnId: null as number | null,
  taskDropTarget: null as {
    columnId: number;
    taskId: number;
    position: 'before' | 'after';
  } | null,
  editingBoard: null as ITaskBoardBoard | null,
  boardDragIndex: null as number | null,
  boardDropIndex: null as number | null,
  isBoardsPanelCollapsed:
    typeof window !== 'undefined' &&
    window.localStorage.getItem('task-board-boards-collapsed') === 'true'
});

const toggleBoardsPanel = () => {
  state.isBoardsPanelCollapsed = !state.isBoardsPanelCollapsed;
};

/** Сворачивает только представление группы, сохраняя её задачи и серверные счётчики. */
const toggleTaskColumn = async (columnId: number): Promise<void> => {
  if (collapsedColumnIds.has(columnId)) collapsedColumnIds.delete(columnId);
  else collapsedColumnIds.add(columnId);
  // После сворачивания соседние группы могут оказаться в видимой области.
  await nextTick();
  handleTaskListScroll();
};

/** Догружает видимые группы при общей вертикальной прокрутке режима списка. */
const handleTaskListScroll = (): void => {
  if (
    taskView.value !== 'list' ||
    state.isInitialLoading ||
    state.isBoardLoading
  )
    return;
  boardColumns.value.forEach(column => void fillColumnViewport(column.id));
};

watch(taskView, async () => {
  // Переключение вида меняет только геометрию уже загруженных данных.
  state.columnMenuId = null;
  onDragEnd();
  taskPointerDrag.cancel();
  onTaskDragEnd();
  await nextTick();
  boardColumns.value.forEach(column => void fillColumnViewport(column.id));
});

// Projects and CRM use one implementation; the project supplies its existing viewports.
const projectDragScroll = useKanbanDragScroll({
  getColumns: (): HTMLElement | null => columnsRef.value,
  isDragging: (): boolean =>
    Boolean(state.draggedTask) || state.draggedId !== null,
  isWheelDragging: (): boolean => Boolean(state.draggedTask),
  isHorizontal: (): boolean => taskView.value === 'cards',
  getViewport: (x, y, columns): HTMLElement | null => {
    if (taskView.value === 'list') return columns;
    const hovered = document
      .elementFromPoint(x, y)
      ?.closest<HTMLElement>('[data-task-column-id]');

    return hovered && columns.contains(hovered)
      ? columnBodyElements.get(Number(hovered.dataset.taskColumnId)) || null
      : null;
  }
});

const {
  stop: stopDragScroll,
  update: updateDragScroll,
  handleLeave: handleDragLeave,
  handleWheel: handleColumnsWheel
} = projectDragScroll;

/** Вычисляет число элементов, которые помещаются в вертикальную область списка. */
const getViewportCapacity = (
  container: HTMLElement,
  itemSelector: string,
  fallbackItemHeight: number
): number => {
  // Первый реальный элемент учитывает текущий масштаб браузера и фактический контент.
  const firstItem = container.querySelector<HTMLElement>(itemSelector);
  const itemHeight =
    firstItem?.getBoundingClientRect().height || fallbackItemHeight;
  const computedStyle = window.getComputedStyle(container);
  const gap = Number.parseFloat(computedStyle.rowGap || computedStyle.gap) || 0;

  // Округление вверх исключает незаполненную нижнюю часть видимой области.
  return Math.max(
    1,
    Math.ceil((container.clientHeight + gap) / Math.max(1, itemHeight + gap))
  );
};

/** Возвращает состояние загрузки конкретной колонки без создания копии. */
const getColumnPageState = (columnId: number) =>
  columnPageStates.value[columnId];

/** Показывает серверный итог, а в режиме подзадач — число развёрнутых карточек. */
const getColumnDisplayCount = (columnId: number): number => {
  // Без подзадач серверный total уже учитывает все фильтры и все страницы.
  if (getColumnPageState(columnId)?.initialized) {
    return getColumnPageState(columnId).total;
  }

  // До первого ответа доступен только локально известный список карточек.
  return getVisibleColumnTasks(columnId).length;
};

/** Определяет число скелетонов для начальной или следующей страницы колонки. */
const getColumnSkeletonCount = (columnId: number): number => {
  const page = getColumnPageState(columnId);
  if (page?.error || page?.refreshRequestId) return 0;
  const capacity = columnCapacities[columnId] || 1;

  // До первого ответа скелетоны заполняют оценённую видимую область.
  if (!page?.initialized) {
    return Math.max(1, capacity);
  }

  // Следующая страница не занимает место, пока запрос действительно не начался.
  return page.isLoading ? 1 : 0;
};

/** Определяет число скелетонов в постраничном списке досок. */
const boardSkeletonCount = computed(() => {
  // Во время запроса заполняем всю видимую область, после него оставляем хвост.
  if (boardsLoading.value) {
    return Math.max(1, boardCapacity.value);
  }
  return 0;
});

/** Запоминает DOM-контейнер колонки и подключает наблюдение за его размером. */
const setColumnBodyRef = (columnId: number, reference: unknown): void => {
  const element = resolveKanbanElement(reference);
  const previousElement = columnBodyElements.get(columnId);

  // Vue передаёт null при удалении колонки или переключении доски.
  if (!(element instanceof HTMLElement)) {
    if (previousElement) {
      viewportResizeObserver?.unobserve(previousElement);
      columnBodyElements.delete(columnId);
    }
    return;
  }

  // Повторный render с тем же узлом не требует новой подписки.
  if (previousElement === element) {
    return;
  }

  if (previousElement) {
    viewportResizeObserver?.unobserve(previousElement);
  }
  columnBodyElements.set(columnId, element);
  viewportResizeObserver?.observe(element);
};

/** Проверяет конец конкретной группы относительно общей области прокрутки списка. */
const isColumnListEndVisible = (
  columnId: number,
  container: HTMLElement
): boolean => {
  const viewport = columnsRef.value;
  if (!viewport || collapsedColumnIds.has(columnId)) return false;
  const viewportBounds = viewport.getBoundingClientRect();
  const bounds = container.getBoundingClientRect();
  const threshold = Math.max(80, viewportBounds.height * 0.25);
  // Группы за экраном не загружаются целиком из-за отсутствия собственного scrollbar.
  return (
    bounds.top < viewportBounds.bottom + threshold &&
    bounds.bottom >= viewportBounds.top - threshold &&
    bounds.bottom <= viewportBounds.bottom + threshold
  );
};

/** Догружает недостающие карточки до нижней границы видимой области колонки. */
const fillColumnViewport = async (columnId: number): Promise<void> => {
  const container = columnBodyElements.get(columnId);
  if (!container || fillingColumns.has(columnId)) return;

  fillingColumns.add(columnId);
  try {
    // Каждая порция меняет геометрию: высокая первая карточка не определяет весь список.
    while (columnBodyElements.get(columnId) === container) {
      await nextTick();
      const page = getColumnPageState(columnId);
      if (
        !container.clientHeight ||
        !container.clientWidth ||
        !page?.hasMore ||
        page.error ||
        page.refreshRequestId ||
        page.isLoading ||
        !(taskView.value === 'list'
          ? isColumnListEndVisible(columnId, container)
          : isNearListEnd(container))
      )
        break;

      const capacity =
        taskView.value === 'list' && columnsRef.value
          ? Math.max(
              1,
              Math.ceil(
                columnsRef.value.getBoundingClientRect().height /
                  (container
                    .querySelector('.task-card-wrapper')
                    ?.getBoundingClientRect().height || 50)
              )
            )
          : getViewportCapacity(container, '.task-card-wrapper', 112);
      columnCapacities[columnId] = capacity;
      const previousLoaded = page.loaded;
      const result = await taskBoardStore.loadColumnTasks(
        columnId,
        Math.min(100, capacity)
      );
      if (!result.ok) {
        showError(result.message);
        break;
      }
      // Пустой/устаревший ответ не должен создавать бесконечную последовательность запросов.
      if (getColumnPageState(columnId)?.loaded <= previousLoaded) break;
    }
  } finally {
    fillingColumns.delete(columnId);
  }
};

/** Догружает доски до высоты левой панели с учётом её свёрнутого режима. */
const fillBoardsViewport = async (): Promise<void> => {
  const container = boardsListRef.value;
  if (!container || fillingBoards) return;

  fillingBoards = true;
  try {
    while (boardsListRef.value === container) {
      await nextTick();
      if (
        !container.clientHeight ||
        boardsLoading.value ||
        !boardsHasMore.value ||
        !isNearListEnd(container)
      )
        break;
      boardCapacity.value = getViewportCapacity(
        container,
        '.board-item',
        state.isBoardsPanelCollapsed ? 40 : 65
      );
      const previousLoaded = boards.value.length;
      const result = await taskBoardStore.loadMoreBoards(
        Math.min(100, boardCapacity.value)
      );
      if (!result.ok) {
        showError(result.message);
        break;
      }
      if (boards.value.length <= previousLoaded) break;
    }
  } finally {
    fillingBoards = false;
  }
};

/** Проверяет, приблизился ли пользователь к концу вертикального списка. */
const isNearListEnd = (container: HTMLElement): boolean => {
  // Порог в четверть viewport позволяет начать запрос до появления пустого места.
  const threshold = Math.max(80, container.clientHeight * 0.25);
  return (
    container.scrollHeight - container.scrollTop - container.clientHeight <=
    threshold
  );
};

/** Загружает следующую viewport-порцию при прокрутке колонки. */
const handleColumnScroll = async (
  columnId: number,
  event: Event
): Promise<void> => {
  const container = event.currentTarget as HTMLElement;
  const page = getColumnPageState(columnId);
  if (!page?.hasMore || page.isLoading || !isNearListEnd(container)) {
    return;
  }

  // После ответа снова проверяем нижнюю границу, даже если нового scroll не произошло.
  await fillColumnViewport(columnId);
};

/** Повторяет неудачную порцию по запросу пользователя без фонового цикла ошибок. */
const retryColumnLoading = async (columnId: number): Promise<void> => {
  const page = getColumnPageState(columnId);
  if (page) page.error = undefined;
  if (page?.initialized) {
    scheduleBoardReconciliation(true);
    return;
  }
  await fillColumnViewport(columnId);
};

/** Загружает следующую viewport-порцию при прокрутке списка досок. */
const handleBoardsScroll = async (event: Event): Promise<void> => {
  const container = event.currentTarget as HTMLElement;
  if (
    !boardsHasMore.value ||
    boardsLoading.value ||
    !isNearListEnd(container)
  ) {
    return;
  }

  await fillBoardsViewport();
};

/** Выполняет двухфазную загрузку: один элемент для замера, затем заполнение viewport. */
const initializeViewportLoading = async (): Promise<void> => {
  const initialCapacities = Object.fromEntries(
    boardColumns.value.map(column => [column.id, 1])
  );

  // Первая лёгкая страница каждой колонки загружается параллельно.
  const result = await taskBoardStore.reloadVisibleColumns(
    initialCapacities,
    getTaskQueryFilters()
  );
  if (!result.ok) {
    showError(result.message);
  }

  // После render известны реальные высоты карточек и доступной панели.
  await nextTick();
  await Promise.all([
    fillBoardsViewport(),
    ...boardColumns.value.map(column => fillColumnViewport(column.id))
  ]);
};

/** Создаёт единый ResizeObserver для zoom, изменения окна и сворачивания панели. */
const setupViewportObserver = (): void => {
  // В среде без DOM наблюдатель не создаётся.
  if (typeof ResizeObserver === 'undefined') {
    return;
  }

  viewportResizeObserver?.disconnect();
  viewportResizeObserver = new ResizeObserver(entries => {
    entries.forEach(entry => {
      if (entry.target === boardsListRef.value) {
        void fillBoardsViewport();
        return;
      }
      if (entry.target === columnsRef.value) {
        handleTaskListScroll();
        return;
      }

      // Колонка помечена id в шаблоне, поэтому не зависит от порядка DOM-узлов.
      const columnId = Number((entry.target as HTMLElement).dataset.columnId);
      if (Number.isInteger(columnId)) {
        void fillColumnViewport(columnId);
      }
    });
  });

  if (boardsListRef.value) {
    viewportResizeObserver.observe(boardsListRef.value);
  }
  if (columnsRef.value) viewportResizeObserver.observe(columnsRef.value);
  columnBodyElements.forEach(element =>
    viewportResizeObserver?.observe(element)
  );
};

watch(
  () => state.editingColumnId,
  id => {
    if (id !== null) {
      nextTick(() => {
        const el = editColumnInput.value;
        if (Array.isArray(el)) {
          el[0]?.focus();
        } else {
          el?.focus();
        }
      });
    }
  }
);

watch(
  () => state.isBoardsPanelCollapsed,
  value => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem('task-board-boards-collapsed', String(value));
    // После анимации ширины карточки имеют другую высоту и требуют нового замера.
    void nextTick().then(() => fillBoardsViewport());
  }
);

const tagOptions = computed(() => projectTags.value);

const getColumnTasks = (columnId: number) =>
  taskBoardStore.getColumnTasks(columnId);

/** Проверяет отдельную карточку внутри отобранного сервером корневого контейнера. */
const matchesTaskFilters = (task: ITaskBoardTask): boolean => {
  const dates = taskDateFilters.value;
  if (
    !matchesTaskDateRange(task.startDate, dates.startDateFrom) ||
    !matchesTaskDateRange(task.dueDate, undefined, dates.dueDateTo)
  )
    return false;

  // Один создатель задачи должен совпасть с любым выбранным пользователем.
  if (
    filterState.creatorIds.length &&
    !filterState.creatorIds.includes(String(task.createdById))
  ) {
    return false;
  }

  // Внутри группы исполнителей достаточно совпадения хотя бы с одним id.
  if (
    filterState.assigneeIds.length &&
    !filterState.assigneeIds.some(id => task.assigneeIds.includes(id))
  ) {
    return false;
  }

  // Приоритет задачи одиночный, а фильтр допускает несколько значений.
  if (
    filterState.priorities.length &&
    !filterState.priorities.includes(task.priority)
  ) {
    return false;
  }

  // Внутри группы тегов также применяется логика OR.
  if (
    filterState.tagIds.length &&
    !filterState.tagIds.some(id => task.tags.includes(id))
  ) {
    return false;
  }

  return true;
};

/**
 * Возвращает карточки выбранной колонки с учётом режима показа подзадач.
 * Подзадачи идут после упорядоченных верхнеуровневых задач, потому что их
 * собственный order не участвует в ручной сортировке канбана.
 */
const visibleTasksByColumn = computed(() => {
  const tasksById = new Map(tasks.value.map(task => [task.id, task]));
  const columns = new Map<number, ITaskBoardTask[]>();
  for (const column of boardColumns.value) {
    const roots = getColumnTasks(column.id);
    const children =
      filterState.showSubtasks || filterState.archive === 'archived'
        ? (getColumnPageState(column.id)?.taskIds ?? [])
            .map(id => tasksById.get(id))
            .filter(
              (task): task is ITaskBoardTask =>
                !!task?.parentTaskId && task.columnId === column.id
            )
            .sort((a, b) => a.taskNumber - b.taskNumber)
        : [];
    columns.set(column.id, [...roots, ...children].filter(matchesTaskFilters));
  }
  return columns;
});

/** Повторный render окна использует рассчитанные списки, не перебирая все задачи доски. */
const getVisibleColumnTasks = (columnId: number): ITaskBoardTask[] =>
  visibleTasksByColumn.value.get(columnId) ?? [];

const boardColumns = computed(() => taskBoardStore.boardColumns);

/** В общем архиве у одноимённых колонок видна исходная доска. */
const getColumnLabel = (column: ITaskBoardColumn): string =>
  column.boardTitle ? `${column.boardTitle} / ${column.title}` : column.title;

/** Считает все дочерние задачи, включая скрытые фильтром карточек подзадачи. */
const subtaskCounters = computed(
  (): Record<number, ITaskCardSubtaskCounter> => {
    const completedColumnIds = new Set(
      boardColumns.value
        .filter(column => column.status === 'completed')
        .map(column => column.id)
    );
    const counters: Record<number, ITaskCardSubtaskCounter> = {};

    for (const task of tasks.value) {
      if (!task.parentTaskId) continue;

      const counter = (counters[task.parentTaskId] ??= {
        total: 0,
        completed: 0
      });
      counter.total += 1;

      // Завершение определяется существующим статусом колонки подзадачи.
      if (task.columnId !== null && completedColumnIds.has(task.columnId)) {
        counter.completed += 1;
      }
    }

    return counters;
  }
);

// Фильтр, удаление карточки и ответ запроса могут убрать scrollbar без события resize.
watch(
  () =>
    JSON.stringify(
      boardColumns.value.map(column => {
        const page = getColumnPageState(column.id);
        return [
          column.id,
          page?.isLoading,
          page?.refreshRequestId,
          page?.hasMore,
          getVisibleColumnTasks(column.id).map(task => [
            task.id,
            task.title,
            task.assigneeIds.length,
            task.tags.length
          ])
        ];
      })
    ),
  () => {
    if (state.isInitialLoading || state.isBoardLoading) return;
    boardColumns.value.forEach(column => void fillColumnViewport(column.id));
  },
  { flush: 'post' }
);

/** Перезапрашивает видимые порции всех колонок по актуальному набору фильтров. */
const reloadFilteredColumns = async (): Promise<void> => {
  if (
    state.isInitialLoading ||
    !(selectedBoardId.value || isArchiveOverview.value)
  ) {
    return;
  }

  const capacities = Object.fromEntries(
    boardColumns.value.map(column => [
      column.id,
      columnCapacities[column.id] || 1
    ])
  );
  const result = await taskBoardStore.reloadVisibleColumns(
    capacities,
    getTaskQueryFilters()
  );
  if (!result.ok) {
    showError(result.message);
  }

  // Пустое место после короткой страницы заполняется по фактической высоте.
  await nextTick();
  await Promise.all(
    boardColumns.value.map(column => fillColumnViewport(column.id))
  );
};

/** Планирует единственный запрос, отменяя ещё не запущенный запрос старого фильтра. */
const scheduleTaskFilterReload = (delay: number): void => {
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer);
  }

  searchDebounceTimer = setTimeout(() => {
    searchDebounceTimer = null;
    void reloadFilteredColumns();
  }, delay);
};

watch(
  () => filterState.search,
  () => scheduleTaskFilterReload(300)
);

watch(
  () => [
    filterState.assigneeIds.join(','),
    filterState.creatorIds.join(','),
    filterState.priorities.join(','),
    filterState.tagIds.join(','),
    filterState.showSubtasks,
    JSON.stringify(taskDateFilters.value),
    filterState.archive
  ],
  () => scheduleTaskFilterReload(0)
);

watch(
  () => boardColumns.value.map(column => column.id).join(','),
  async () => {
    // Первичная загрузка и переключение доски сами запускают двухфазный поток.
    if (state.isInitialLoading || state.isBoardLoading) {
      return;
    }

    // Новые DOM-контейнеры появляются после создания колонки или смены доски.
    await nextTick();
    setupViewportObserver();
    const filters = getTaskQueryFilters();
    taskBoardStore.setTaskFilters(filters);

    // Инициализируем только ещё не загруженные колонки, не сбрасывая соседние.
    await Promise.all(
      boardColumns.value.map(async column => {
        const page = getColumnPageState(column.id);
        if (!page?.initialized && !page?.isLoading) {
          const result = await taskBoardStore.loadColumnTasks(column.id, 1, {
            filters
          });
          if (!result.ok) {
            showError(result.message);
          }
        }
        await nextTick();
        await fillColumnViewport(column.id);
      })
    );
  }
);

/** Обновляет только ссылку карточки, сохраняя экран, вид и другие параметры. */
const replaceTaskQuery = async (taskId: number | null): Promise<void> => {
  const currentTaskId = getRouteTaskId();
  if (currentTaskId === taskId) {
    return;
  }

  const nextQuery = { ...route.query };
  if (taskId === null) {
    delete nextQuery.task;
    if (props.modalOnly) delete nextQuery.taskProject;
  } else {
    nextQuery.task = String(taskId);
  }

  await router.replace({ query: nextQuery });
};

/** Переключает доску и сохраняет лоадер до завершения последнего запроса. */
const selectBoard = async (id: number | null): Promise<boolean> => {
  // Повторный клик по активной доске не запускает лишнюю загрузку.
  if (
    selectedBoardId.value === id &&
    !(id === null && taskBoardStore.archiveOverviewError)
  )
    return true;

  const requestId = ++boardSwitchRequestId;
  state.isBoardLoading = true;

  try {
    const result =
      id === null
        ? await taskBoardStore.selectArchiveOverview()
        : await taskBoardStore.selectBoard(id);
    // Только последний выбор управляет ошибкой и WebSocket-комнатой.
    if (requestId !== boardSwitchRequestId) return true;
    if (!result.ok) {
      showError(result.message);
      return false;
    }

    if (id === null) boardSocket.leaveBoard();
    else boardSocket.joinBoard(id);
    // Структура уже готова: показываем её, чтобы измерить доступную высоту колонок.
    state.isBoardLoading = false;
    await nextTick();
    setupViewportObserver();
    await initializeViewportLoading();
    return true;
  } finally {
    // Устаревший ответ не должен скрывать лоадер более новой доски.
    if (requestId === boardSwitchRequestId) {
      state.isBoardLoading = false;
    }
  }
};

/** Возвращает задачу верхнего открытого окна для повторных кликов и синхронизации ссылки. */
const getOpenTaskId = (): number | null =>
  (state.isSubtaskModalOpen
    ? state.subtaskEditingTask?.id
    : state.isTaskModalOpen
      ? state.editingTask?.id
      : null) ?? null;

let openingTaskBoard = false;

/** Открывает доску по актуальному расположению после сохранения открытой задачи. */
async function openTaskOnBoard(): Promise<void> {
  const taskId = getOpenTaskId();
  if (!props.modalOnly || !taskId || openingTaskBoard) return;

  openingTaskBoard = true;
  try {
    const sourcePath = route.fullPath;
    if (!(await flushOpenTaskChanges()) || route.fullPath !== sourcePath)
      return;

    const result = await taskBoardStore.fetchTaskById(taskId);
    if (route.fullPath !== sourcePath || getOpenTaskId() !== taskId) return;
    if (!result.ok || !result.data) {
      showError(result.message);
      return;
    }

    const { projectId: targetProjectId, boardId } = result.data;
    const title = projects.value.find(
      project => project.id === targetProjectId
    )?.title;
    await router.push({
      name: 'project',
      params: { id: targetProjectId },
      query: { title, board: String(boardId), task: String(taskId) }
    });
  } finally {
    openingTaskBoard = false;
  }
}

/** Возвращает расположение текущей страницы или уже открытого родителя подзадачи. */
const getTaskModalLocation = (
  task: ITaskBoardTask
): ITaskModalLocationContext => {
  if (task.parentTaskId && state.editingTask?.id === task.parentTaskId) {
    return {
      projectId: state.taskProjectId ?? projectId.value,
      boardId: state.taskBoardId ?? selectedBoardId.value
    };
  }

  return {
    projectId: projectId.value,
    boardId:
      selectedBoardId.value ??
      boardColumns.value.find(column => column.id === task.columnId)?.boardId ??
      null
  };
};

/** В общем архиве восстановление зависит от исходной доски конкретной карточки. */
const isTaskBoardArchived = (boardId: number | null): boolean =>
  isArchiveOverview.value
    ? boardColumns.value.some(
        column => column.boardId === boardId && column.boardArchived
      )
    : taskBoardStore.boardArchiveMode === 'archived';

/** Показывает загруженную карточку; ответ фонового запроса не управляет открытием окна. */
const showTaskModal = (
  task: ITaskBoardTask,
  location: ITaskModalLocationContext
): void => {
  if (task.parentTaskId) {
    const parentTask = tasks.value.find(
      parent => parent.id === task.parentTaskId
    );
    if (parentTask) {
      state.editingTask = parentTask;
      state.taskProjectId = location.projectId;
      state.taskBoardId = location.boardId;
      state.taskColumnId = parentTask.columnId;
      state.isTaskModalOpen = true;
    } else {
      // Родитель может быть за пределами страницы; чужое родительское окно не сохраняем.
      state.editingTask = null;
      state.taskProjectId = null;
      state.taskBoardId = null;
      state.isTaskModalOpen = false;
    }
    state.subtaskEditingTask = task;
    state.subtaskProjectId = location.projectId;
    state.subtaskBoardId = location.boardId;
    state.subtaskColumnId = task.columnId;
    state.isSubtaskModalOpen = true;
  } else {
    state.subtaskEditingTask = null;
    state.subtaskProjectId = null;
    state.subtaskBoardId = null;
    state.subtaskColumnId = null;
    state.editingTask = task;
    state.taskProjectId = location.projectId;
    state.taskBoardId = location.boardId;
    state.taskColumnId = task.columnId;
    state.isSubtaskModalOpen = false;
    state.isTaskModalOpen = true;
  }
  emit('taskOpened', task.id);
  // Прочтение комментариев связано с открытием задачи, не с просмотром её строки.
  void useTaskCommentCountersStore().markTaskRead(task.id);
  // На странице доски это общий путь для карточек, подзадач и прямых ссылок.
  if (!props.modalOnly) void activityStore.markTaskRead(task.id);
};

/** Открывает карточку сразу и сверяет данные в фоне, учитывая только последний выбор. */
const openTaskModal = async (
  task: ITaskBoardTask,
  options: ITaskModalOpenOptions = {}
): Promise<void> => {
  const {
    syncUrl = true,
    refresh = true,
    location = getTaskModalLocation(task)
  } = options;
  if (getOpenTaskId() === task.id || pendingTaskOpenId === task.id) return;
  const openRequestId = ++taskOpenRequestId;
  pendingTaskOpenId = task.id;
  if (state.isTaskModalOpen || state.isSubtaskModalOpen) {
    const saved = await flushOpenTaskChanges();
    if (openRequestId !== taskOpenRequestId) return;
    if (!saved) {
      pendingTaskOpenId = null;
      return;
    }
  }
  showTaskModal(task, location);
  pendingTaskOpenId = null;
  if (syncUrl) void replaceTaskQuery(task.id);
  if (!refresh) return;
  const snapshotRevision = taskBoardStore.taskSnapshotRevision;
  const lookup = await taskBoardStore.fetchTaskById(task.id);
  if (openRequestId !== taskOpenRequestId || getOpenTaskId() !== task.id)
    return;
  if (!lookup.ok || !lookup.data) {
    showError(lookup.message);
    return;
  }
  // Открытие перечитывает полную иерархию независимо от видимой страницы и локальных черновиков.
  const freshTask = mergeLinkedTaskHierarchy(
    lookup.data,
    snapshotRevision === taskBoardStore.taskSnapshotRevision
  );

  syncOpenTaskReference(freshTask);
};

const closeTaskLinkModal = async (
  modal: 'task' | 'subtask',
  options: { syncUrl?: boolean } = {}
) => {
  const { syncUrl = true } = options;
  if (modal === 'subtask' ? !state.isSubtaskModalOpen : !state.isTaskModalOpen)
    return;
  const closeRequestId = ++taskOpenRequestId;
  pendingTaskOpenId = null;
  const modalRef = modal === 'subtask' ? subtaskModalRef : taskModalRef;
  if ((await modalRef.value?.flushChanges()) === false) return;
  if (closeRequestId !== taskOpenRequestId) return;

  if (modal === 'subtask') {
    state.isSubtaskModalOpen = false;
    state.subtaskEditingTask = null;
    state.subtaskProjectId = null;
    state.subtaskBoardId = null;
    state.subtaskColumnId = null;
    state.pendingParentTaskId = null;
  } else {
    state.isTaskModalOpen = false;
    state.editingTask = null;
    state.taskProjectId = null;
    state.taskBoardId = null;
  }

  if (syncUrl) {
    await replaceTaskQuery(
      modal === 'subtask' && state.isTaskModalOpen
        ? state.editingTask?.id ?? null
        : null
    );
  }
};

/**
 * Добавляет полученную по прямой ссылке иерархию в текущее состояние без дублей.
 * Повторное добавление нужно после переключения доски, которое очищает карточки.
 */
const mergeLinkedTaskHierarchy = (
  lookup: IBoardTaskLookup<ITaskBoardTask>,
  reconcileChildren = false
): ITaskBoardTask => {
  // Открытая задача получает свежий снимок; реактивные ссылки существующих карточек сохраняются.
  for (const task of lookup.tasks) {
    const existing = tasks.value.find(item => item.id === task.id);
    if (!existing) taskBoardStore.tasks.push(task);
    else if (
      !existing.updatedAt ||
      !task.updatedAt ||
      Date.parse(existing.updatedAt) <= Date.parse(task.updatedAt)
    )
      Object.assign(existing, task);
  }
  if (reconcileChildren) {
    const root = lookup.tasks.find(task => !task.parentTaskId);
    const receivedIds = new Set(lookup.tasks.map(task => task.id));
    if (root)
      taskBoardStore.tasks = tasks.value.filter(
        task => task.parentTaskId !== root.id || receivedIds.has(task.id)
      );
  }

  // Возвращаем реактивный объект хранилища, если он уже появился на доске.
  return tasks.value.find(task => task.id === lookup.task.id) || lookup.task;
};

/**
 * Фоном подготавливает доску открытой по ссылке задачи после показа модального окна.
 */
const prepareLinkedTaskBoard = async (
  lookup: IBoardTaskLookup<ITaskBoardTask>,
  requestId: number
): Promise<boolean> => {
  if (route.query.board === 'archive' && lookup.task.isArchived) {
    await openBoardFromRoute();
    if (requestId !== taskLinkRequestId || projectId.value !== lookup.projectId)
      return false;
    mergeLinkedTaskHierarchy(lookup);

    return true;
  }

  // Прямая ссылка на архивную доску открывает правильный список, а не скрытую активную.
  if (lookup.boardArchived && taskBoardStore.boardArchiveMode !== 'archived') {
    filterState.archive = 'archived';
    await taskBoardStore.setBoardArchiveMode('archived', false);
  } else if (lookup.task.isArchived) filterState.archive = 'archived';
  // Целевая доска может ещё не попасть в короткую страницу левого меню.
  const boardsResult = await taskBoardStore.loadAllBoards();
  // Устаревшая ссылка не должна переключать доску или показывать свою ошибку.
  if (requestId !== taskLinkRequestId || getRouteTaskId() !== lookup.task.id) {
    return false;
  }
  if (!boardsResult.ok) {
    showError(boardsResult.message);
    return false;
  }

  // Загружаем структуру именно той доски, где находится открытая задача.
  if (selectedBoardId.value !== lookup.boardId) {
    const isBoardSelected = await selectBoard(lookup.boardId);
    if (!isBoardSelected || requestId !== taskLinkRequestId) {
      return false;
    }
  }

  // Переключение доски очищает карточки, поэтому возвращаем открытую иерархию в состояние.
  mergeLinkedTaskHierarchy(lookup);
  return true;
};

/**
 * Открывает задачу из query-параметра сразу после её точечного запроса.
 * @param taskId Идентификатор задачи из прямой ссылки или null для закрытия модального окна.
 * @param prepareBoard Загружать ли доску задачи в рамках этого вызова.
 */
const openTaskFromRoute = async (
  taskId: number | null,
  prepareBoard = true
): Promise<IBoardTaskLookup<ITaskBoardTask> | null> => {
  const requestId = ++taskLinkRequestId;

  if (!taskId) {
    taskOpenRequestId += 1;
    pendingTaskOpenId = null;
    if (state.isSubtaskModalOpen) {
      await closeTaskLinkModal('subtask', { syncUrl: false });
    }
    if (state.isTaskModalOpen) {
      await closeTaskLinkModal('task', { syncUrl: false });
    }
    return null;
  }

  if (getOpenTaskId() === taskId) return null;

  const currentTask = tasks.value.find(task => task.id === taskId);
  // На готовой доске повторный запрос не нужен; при первичной загрузке всё ещё получаем расположение.
  if (currentTask && prepareBoard) {
    await openTaskModal(currentTask, { syncUrl: false });
    return null;
  }

  // Сервер сразу возвращает расположение задачи, поэтому не перебираем все карточки досок.
  const lookupResult = await taskBoardStore.fetchTaskById(taskId);
  if (requestId !== taskLinkRequestId) {
    return null;
  }
  if (!lookupResult.ok || !lookupResult.data) {
    showError(lookupResult.message);
    await replaceTaskQuery(null);
    return null;
  }

  if (
    (props.modalOnly || route.query.board === 'archive') &&
    lookupResult.data.projectId !== projectId.value
  ) {
    // Подменённая ссылка не смешивает атрибуты и участников разных проектов.
    showError('Задача не относится к выбранному проекту');
    await replaceTaskQuery(null);
    return null;
  }

  // Модальное окно не ждёт проект, список досок и остальные карточки канбана.
  const linkedTask = mergeLinkedTaskHierarchy(lookupResult.data);
  await openTaskModal(linkedTask, {
    syncUrl: false,
    refresh: false,
    location: {
      projectId: lookupResult.data.projectId,
      boardId: lookupResult.data.boardId
    }
  });

  // Обычная смена query на уже загруженной странице сохраняет прежнее полное поведение.
  if (prepareBoard) {
    await prepareLinkedTaskBoard(lookupResult.data, requestId);
  }

  return lookupResult.data;
};

// === Drag & Drop досок ===
const onBoardDragStart = (idx: number, e: DragEvent) => {
  state.boardDragIndex = idx;
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move';
  }
};

const onBoardDragOver = (idx: number) => {
  if (state.boardDragIndex === null || state.boardDragIndex === idx) return;
  state.boardDropIndex = idx;
};

const onBoardDragLeave = () => {
  state.boardDropIndex = null;
};

const onBoardDrop = async (dropIdx: number) => {
  const dragIdx = state.boardDragIndex;
  state.boardDropIndex = null;
  state.boardDragIndex = null;
  if (dragIdx === null || dragIdx === dropIdx) return;

  const result = await taskBoardStore.reorderBoards(dragIdx, dropIdx);
  if (!result.ok) {
    showError(result.message);
  }
};

const onBoardDragEnd = () => {
  state.boardDragIndex = null;
  state.boardDropIndex = null;
};

const formatDate = (dateStr: string | Date): string => {
  const d = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(2);
  return `${dd}.${mm}.${yy}`;
};

// Дата начала = startDate ?? createdAt; дата конца = endDate (если есть)
const getBoardPeriod = (board: ITaskBoardBoard): string => {
  const start = board.startDate ?? new Date(board.createdAt);
  const startStr = formatDate(start);
  if (board.endDate) {
    return `${startStr} - ${formatDate(board.endDate)}`;
  }
  return startStr;
};

const getTaskDraftContext = (): ITaskDraftContext => ({
  projectId: projectId.value,
  columnId: state.taskColumnId,
  taskId: state.editingTask?.id ?? null,
  parentTaskId:
    state.pendingParentTaskId ?? state.editingTask?.parentTaskId ?? null,
  modalKind: 'task'
});

const getSubtaskDraftContext = (): ITaskDraftContext => ({
  projectId: projectId.value,
  columnId: state.subtaskColumnId,
  taskId: state.subtaskEditingTask?.id ?? null,
  parentTaskId:
    state.pendingParentTaskId ?? state.subtaskEditingTask?.parentTaskId ?? null,
  modalKind: 'subtask'
});

const clearDraftSilently = async (context: ITaskDraftContext) => {
  try {
    await deleteTaskDraft(context);
  } catch {
    // ignore draft cleanup errors
  }
};

const getInitials = (title: string): string => {
  const words = title.trim().split(/\s+/);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return title.charAt(0).toUpperCase();
};

/** Открывает существующее окно редактирования проекта только его создателю. */
const openProjectSettings = (): void => {
  // Повторяем проверку в обработчике, даже если кнопка уже скрыта в шаблоне.
  if (
    !canEditCurrentProject.value ||
    !currentProject.value ||
    !permissionsStore.canRequirement(PROJECTS_PERMISSIONS.update)
  )
    return;
  state.isProjectSettingsOpen = true;
};

/** Закрывает окно редактирования текущего проекта. */
const closeProjectSettings = (): void => {
  state.isProjectSettingsOpen = false;
};

/** Переключает страницу на проект, выбранный в обязательном фильтре. */
const changeProject = async (nextProjectId: string): Promise<void> => {
  // Не выполняем навигацию для повреждённого или текущего значения.
  const normalizedProjectId = Number(nextProjectId);
  if (!Number.isInteger(normalizedProjectId) || normalizedProjectId <= 0) {
    filterState.projectId = String(projectId.value);
    return;
  }
  if (normalizedProjectId === projectId.value) return;

  // После навигации компонент восстановит локальные фильтры нового проекта.
  closeProjectSettings();

  const targetProject = projects.value.find(
    project => project.id === normalizedProjectId
  );
  await router.push({
    name: 'project',
    params: { id: normalizedProjectId },
    query: targetProject ? { title: targetProject.title } : undefined
  });
};

/** Сохраняет настройки проекта через тот же store, что и страница проектов. */
const handleSaveProject = async (form: IBoardProjectForm): Promise<void> => {
  if (state.isProjectSaving) return;

  // Клиент не отправляет изменение от пользователя, который не создал проект.
  if (!canEditCurrentProject.value) {
    showError('Редактировать проект может только его создатель');
    closeProjectSettings();
    return;
  }

  state.isProjectSaving = true;
  try {
    const result = await taskBoardProjectsStore.saveProject(
      form,
      projectId.value
    );
    if (!result.ok) {
      showError(result.message);
      return;
    }

    // Обновляем данные, которые используются карточками и фильтрами текущей доски.
    await taskBoardStore.loadProjectInfo(projectId.value);
    await taskBoardStore.loadProjectTags(projectId.value);
    filterState.tagIds = filterState.tagIds.filter(id =>
      projectTags.value.some(tag => tag.value === id)
    );

    // Заголовок в URL остаётся синхронизирован с новым названием.
    await router.replace({
      query: { ...route.query, title: form.name }
    });
    showWarnings(result.warnings);
    showSuccess(result.message);
    closeProjectSettings();
  } finally {
    state.isProjectSaving = false;
  }
};

/** Архивирует текущий проект и возвращает пользователя к списку проектов. */
const handleDeleteProject = async (id: number): Promise<void> => {
  // Не разрешаем вызвать действие через скрытое модальное окно.
  if (!canEditCurrentProject.value || id !== projectId.value) {
    showError('Архивировать проект может только его создатель');
    closeProjectSettings();
    return;
  }

  const result = await taskBoardProjectsStore.deleteProject(id);
  if (!result.ok) {
    showError(result.message);
    return;
  }

  showSuccess(result.message);
  closeProjectSettings();
  await router.replace({ name: 'projects' });
};

const openCreateBoard = () => {
  state.isCreateModalOpen = true;
};

const openEditBoard = (board: ITaskBoardBoard) => {
  state.editingBoard = {
    ...board,
    id: board.id,
    title: board.title,
    createdAt: board.createdAt,
    startDate: board.startDate,
    endDate: board.endDate
  };
  state.isEditModalOpen = true;
};

const closeEditModal = () => {
  state.isEditModalOpen = false;
  state.editingBoard = null;
};

const handleCreateBoard = async (form: IBoardForm): Promise<void> => {
  if (state.isBoardSaving) return;

  state.isBoardSaving = true;
  try {
    const result = await taskBoardStore.createBoard(form);
    if (!result.ok) {
      showError(result.message);
      return;
    }

    if (selectedBoardId.value) {
      boardSocket.joinBoard(selectedBoardId.value);
    }
    state.isCreateModalOpen = false;
  } finally {
    state.isBoardSaving = false;
  }
};

const handleUpdateBoard = async (form: IBoardForm): Promise<void> => {
  if (!state.editingBoard || state.isBoardSaving) return;

  state.isBoardSaving = true;
  try {
    const result = await taskBoardStore.updateBoard(
      state.editingBoard.id,
      form
    );
    if (!result.ok) {
      showError(result.message);
      return;
    }

    closeEditModal();
  } finally {
    state.isBoardSaving = false;
  }
};

const handleDeleteBoard = async (id: number) => {
  const result = await taskBoardStore.deleteBoard(id);
  if (!result.ok) {
    showError(result.message);
    return;
  }

  if (selectedBoardId.value) {
    boardSocket.joinBoard(selectedBoardId.value);
  }

  closeEditModal();
};

/** Переключает левую колонку между активными и архивными досками проекта. */
const toggleArchivedBoards = async (): Promise<void> => {
  const requestId = ++boardSwitchRequestId;
  const mode =
    taskBoardStore.boardArchiveMode === 'archived' ? 'active' : 'archived';
  state.isBoardLoading = true;
  filterState.archive = mode;
  try {
    const result = await taskBoardStore.setBoardArchiveMode(mode);
    if (requestId !== boardSwitchRequestId) return;
    if (!result.ok) showError(result.message);
    if (selectedBoardId.value) boardSocket.joinBoard(selectedBoardId.value);
    else boardSocket.leaveBoard();
  } finally {
    if (requestId === boardSwitchRequestId) state.isBoardLoading = false;
  }
  if (!state.isInitialLoading) {
    await nextTick();
    setupViewportObserver();
    await initializeViewportLoading();
  }
};

/** Возвращает всю доску одним запросом и показывает её активные карточки. */
const handleRestoreBoard = async (id: number): Promise<void> => {
  if (state.isBoardSaving) return;
  state.isBoardSaving = true;
  state.isBoardLoading = true;
  try {
    const result = await taskBoardStore.restoreBoard(id);
    if (!result.ok) {
      showError(result.message);
      return;
    }
    filterState.archive = 'active';
    closeEditModal();
    if (selectedBoardId.value) boardSocket.joinBoard(selectedBoardId.value);
  } finally {
    state.isBoardSaving = false;
    state.isBoardLoading = false;
  }
  await nextTick();
  setupViewportObserver();
  await initializeViewportLoading();
};

/** Убирает восстановленную задачу из архивной выдачи и закрывает её архивное окно. */
const handleRestoreTask = async (id: number): Promise<void> => {
  if (state.isTaskSaving) return;
  state.isTaskSaving = true;
  try {
    const result = await taskBoardStore.restoreTask(id);
    if (!result.ok) {
      showError(result.message);
      return;
    }
    if (state.isSubtaskModalOpen) await closeSubtaskModal();
    if (state.isTaskModalOpen) await closeTaskModal();
    if (isArchiveOverview.value) {
      const structure = await taskBoardStore.refreshBoardStructure();
      if (!structure.ok) showError(structure.message);
    }
    await reloadFilteredColumns();
    await taskBoardStore.reloadLoadedBoards();
  } finally {
    state.isTaskSaving = false;
  }
};

// Выбор активных задач внутри архива досок возвращает к активному списку досок.
watch(
  () => filterState.archive,
  value => {
    if (
      value === 'active' &&
      taskBoardStore.boardArchiveMode === 'archived' &&
      !state.isBoardLoading
    )
      void toggleArchivedBoards();
  }
);

const openAddColumn = async () => {
  state.isAddingColumn = true;
  state.newColumnTitle = '';
  await nextTick();
  addColumnInput.value?.focus();
};

const confirmAddColumn = async () => {
  const title = state.newColumnTitle.trim();
  if (!title) {
    cancelAddColumn();
    return;
  }

  // Убираем input до обновления колонок, чтобы текст и каретка не переехали.
  state.isAddingColumn = false;
  state.newColumnTitle = '';

  const result = await taskBoardStore.createColumn(title);
  if (!result.ok) {
    showError(result.message);
  }
};

const cancelAddColumn = () => {
  state.isAddingColumn = false;
  state.newColumnTitle = '';
};

// === Меню колонки ===
const toggleColumnMenu = (id: number, e: MouseEvent) => {
  e.stopPropagation();
  state.columnMenuId = state.columnMenuId === id ? null : id;
};

const setColumnColor = async (id: number, color: string) => {
  const col = taskBoardStore.columns.find(c => c.id === id);
  if (!col) return;
  const newColor = col.color === color ? '' : color;
  const result = await taskBoardStore.updateColumn(id, { color: newColor });
  if (!result.ok) {
    showError(result.message);
  }
};

const saveColumnTitle = async (id: number, newTitle: string) => {
  if (newTitle.trim()) {
    const result = await taskBoardStore.updateColumn(id, {
      title: newTitle.trim()
    });
    if (!result.ok) {
      showError(result.message);
    }
  }
  state.editingColumnId = null;
};

const deleteColumn = async (id: number) => {
  const result = await taskBoardStore.deleteColumn(id);
  if (!result.ok) {
    showError(result.message);
  }
  state.columnMenuId = null;
};

const askDeleteColumn = (id: number, title: string) => {
  state.deletingColumnId = id;
  state.deletingColumnTitle = title;
  state.isDeleteColumnConfirmOpen = true;
  state.columnMenuId = null;
};

const confirmDeleteColumn = () => {
  if (state.deletingColumnId !== null) {
    deleteColumn(state.deletingColumnId);
    state.deletingColumnId = null;
  }
  state.isDeleteColumnConfirmOpen = false;
};

const closeColumnMenu = () => {
  state.columnMenuId = null;
};

// === WebSocket ===
const boardSocket = useBoardSocket();
useBoardConnectionNotification(boardSocket.connectionState);

let projectLoadRequestId = 0;
let boardSwitchRequestId = 0;
let reconciliationTimer: ReturnType<typeof setTimeout> | null = null;
let reconciliationInterval: ReturnType<typeof setInterval> | null = null;
let reconciliationRunning = false;
let reconciliationPending = false;
let fullReconciliationPending = false;
let pageDisposed = false;

/** Объединяет близкие события и сверяет страницы, не сбрасывая позицию прокрутки. */
const scheduleBoardReconciliation = (full = false): void => {
  reconciliationPending = true;
  fullReconciliationPending ||= full;
  if (
    pageDisposed ||
    reconciliationTimer ||
    reconciliationRunning ||
    state.isInitialLoading ||
    state.isBoardLoading ||
    !(selectedBoardId.value || isArchiveOverview.value)
  )
    return;
  reconciliationTimer = setTimeout(async () => {
    reconciliationTimer = null;
    reconciliationRunning = true;
    reconciliationPending = false;
    const refreshFullSnapshot = fullReconciliationPending;
    fullReconciliationPending = false;
    const boardId = selectedBoardId.value;
    try {
      if (refreshFullSnapshot || isArchiveOverview.value) {
        const structure = await taskBoardStore.refreshBoardStructure();
        if (!structure.ok) throw new Error(structure.message);
      }
      if (boardId !== selectedBoardId.value || pageDisposed) return;
      const capacities = Object.fromEntries(
        boardColumns.value.map(column => [
          column.id,
          Math.max(
            columnCapacities[column.id] || 1,
            getColumnPageState(column.id)?.loaded || 0
          )
        ])
      );
      const result = await taskBoardStore.reloadVisibleColumns(
        capacities,
        getTaskQueryFilters(),
        true
      );
      if (!result.ok) throw new Error(result.message);
      if (boardId !== selectedBoardId.value || pageDisposed) return;
      if (refreshFullSnapshot)
        await Promise.all([refreshOpenTasks(), taskBoardStore.loadUsers()]);
      await nextTick();
      await Promise.all(
        boardColumns.value.map(column => fillColumnViewport(column.id))
      );
    } catch (error) {
      // Повторная сверка при следующем событии/возврате во вкладку не стирает текущие данные.
      console.warn('[Доска] Не удалось сверить изменения.', error);
    } finally {
      reconciliationRunning = false;
      if (reconciliationPending) scheduleBoardReconciliation();
    }
  }, 200);
};

/** Возвращение из фоновой вкладки восполняет события, пропущенные во время сна браузера. */
const handleBoardVisibility = (): void => {
  if (document.visibilityState !== 'visible') return;
  boardSocket.connect();
  scheduleBoardReconciliation(true);
};

/** Обновляет комментарии вместе с задачами; при потере realtime сверяет всю доску. */
const handleBoardFallback = (): void => {
  // Счётчики приходят в страницах задач, поэтому отдельный запрос им не требуется.
  if (pageDisposed || document.visibilityState !== 'visible') return;
  if (boardSocket.connectionState.value === 'connected') {
    if (!props.modalOnly) scheduleBoardReconciliation();
    return;
  }

  handleBoardVisibility();
};

watch(
  () => taskBoardStore.taskMembershipRevision,
  () => scheduleBoardReconciliation()
);

/** Перепривязывает открытые окна к актуальному реактивному объекту задачи. */
const syncOpenTaskReference = (task: ITaskBoardTask): void => {
  // Родительское и дочернее окна могут быть открыты одновременно.
  if (state.editingTask?.id === task.id) {
    state.editingTask = task;
    state.taskColumnId = task.columnId;
  }
  if (state.subtaskEditingTask?.id === task.id) {
    state.subtaskEditingTask = task;
    state.subtaskColumnId = task.columnId;
  }
};

/** Применяет перемещение к открытой задаче, даже если её страница уже выгружена из store. */
const syncOpenTaskColumn = (taskId: number, columnId: number): void => {
  // Обновление выполняется на месте, чтобы ModalTask увидел изменение props.
  if (state.editingTask?.id === taskId) {
    state.editingTask.columnId = columnId;
    state.taskColumnId = columnId;
  }
  if (state.subtaskEditingTask?.id === taskId) {
    state.subtaskEditingTask.columnId = columnId;
    state.subtaskColumnId = columnId;
  }
};

/** Перечитывает с сервера только задачи, которые открыты во время восстановления связи. */
const refreshOpenTasks = async (): Promise<void> => {
  const snapshotRevision = taskBoardStore.taskSnapshotRevision;
  // Set исключает второй запрос, если обе ссылки временно указывают на одну задачу.
  const taskIds = [state.editingTask?.id, state.subtaskEditingTask?.id].filter(
    (taskId): taskId is number => Number.isInteger(taskId)
  );
  const uniqueTaskIds = [...new Set(taskIds)];
  const results = await Promise.all(
    uniqueTaskIds.map(taskId => taskBoardStore.fetchTaskById(taskId))
  );

  results.forEach(result => {
    // Ошибка одной модалки не отменяет успешную синхронизацию второй.
    if (result.ok && result.data?.task) {
      syncOpenTaskReference(
        mergeLinkedTaskHierarchy(
          result.data,
          snapshotRevision === taskBoardStore.taskSnapshotRevision
        )
      );
    } else if (!result.ok) {
      console.warn('[Доска] Не удалось обновить открытую задачу.', {
        message: result.message
      });
    }
  });
};

/** Регистрирует обработчики изменений текущей доски. */
function setupWsHandlers() {
  boardSocket.onUserAvailabilityChanged(data => {
    taskBoardStore.applyUserAvailabilityChanged(data);
    if (!data.ban) void taskBoardStore.loadUsers();
  });
  // Задачи
  boardSocket.onTaskCreated((task: any) => {
    if (filterState.archive === 'archived') {
      scheduleBoardReconciliation();
      return;
    }
    taskBoardStore.applyTaskCreated(task);
  });

  boardSocket.onTaskUpdated((task: any) => {
    const updatedTask = taskBoardStore.applyTaskUpdated(task);
    syncOpenTaskReference(updatedTask);
  });

  boardSocket.onTaskDeleted((data: { id: number }) => {
    if (filterState.archive === 'archived') {
      scheduleBoardReconciliation();
      return;
    }
    taskBoardStore.applyTaskDeleted(data);
  });

  boardSocket.onTaskMoved(data => {
    taskBoardStore.applyTaskMoved(data);
    syncOpenTaskColumn(data.taskId, data.toColumnId);
  });

  boardSocket.onTaskRelocated(data => {
    taskBoardStore.applyTaskRelocated(data);
  });

  // Колонки
  boardSocket.onColumnCreated((col: any) => {
    taskBoardStore.applyColumnCreated(col);
  });

  boardSocket.onColumnUpdated((col: any) => {
    taskBoardStore.applyColumnUpdated(col);
  });

  boardSocket.onColumnDeleted((data: { id: number }) => {
    taskBoardStore.applyColumnDeleted(data);
  });

  boardSocket.onColumnReordered((data: { ids: number[] }) => {
    taskBoardStore.applyColumnReordered(data);
  });

  boardSocket.onConnectionRestored(() => scheduleBoardReconciliation(true));
}

/** Загружает проект при первом открытии и после выбора в фильтре проектов. */
const loadProjectPage = async (targetProjectId: number): Promise<void> => {
  const requestId = ++projectLoadRequestId;
  boardLinkRequestId += 1;
  isResolvingBoardLink.value = false;
  // Смена проекта отменяет визуальное состояние переключения его досок.
  boardSwitchRequestId += 1;
  state.isBoardLoading = false;
  state.isInitialLoading = true;
  filterState.projectId = String(targetProjectId);
  boardSocket.leaveBoard();
  taskBoardStore.resetProjectState();

  try {
    // Некорректный id не должен запускать запросы и оставлять пустой экран проекта.
    if (!Number.isInteger(targetProjectId) || targetProjectId <= 0) {
      await leaveUnavailableProject(
        'Не удалось открыть проект: неверный адрес.'
      );
      return;
    }

    // Точечный запрос задачи запускается раньше загрузки окружения проекта.
    const initialRouteTaskId = getRouteTaskId();
    let linkedTaskPromise = openTaskFromRoute(initialRouteTaskId, false);
    let linkedTaskRequestId = taskLinkRequestId;

    // Список проектов нужен обязательному фильтру и проверке создателя.
    const projectsResult = await taskBoardProjectsStore.fetchProjects();
    if (!projectsResult.ok) {
      showError(projectsResult.message);
    }
    if (requestId !== projectLoadRequestId) return;

    const infoResult = await taskBoardStore.loadProjectInfo(targetProjectId);
    if (!infoResult.ok) {
      // Информация о проекте обязательна, дальнейшая загрузка бессмысленна.
      await leaveUnavailableProject(infoResult.message);
      return;
    }
    if (requestId !== projectLoadRequestId) return;

    const tagsResult = await taskBoardStore.loadProjectTags(targetProjectId);
    if (requestId !== projectLoadRequestId) return;
    if (!tagsResult.ok) {
      showError(tagsResult.message);
    }

    const usersResult = await taskBoardStore.loadUsers();
    if (requestId !== projectLoadRequestId) return;
    if (!usersResult.ok) {
      // Список пользователей не блокирует просмотр, но ошибка должна быть заметна.
      showError(usersResult.message);
    }

    const boardsResult = await taskBoardStore.loadBoardsPage(
      targetProjectId,
      1,
      true
    );
    if (!boardsResult.ok) {
      // Без досок раздел неработоспособен — возвращаемся на безопасную страницу.
      await leaveUnavailableProject(boardsResult.message);
      return;
    }
    if (requestId !== projectLoadRequestId) return;

    // Если query изменился во время загрузки проекта, открываем только последнюю задачу.
    // Окно одной задачи поверх проектов не означает посещения всего проекта.
    if (!props.modalOnly) void activityStore.markProjectRead(targetProjectId);
    const activeRouteTaskId = getRouteTaskId();
    if (activeRouteTaskId !== initialRouteTaskId) {
      linkedTaskPromise = openTaskFromRoute(activeRouteTaskId, false);
      linkedTaskRequestId = taskLinkRequestId;
    }
    const linkedTaskLookup = await linkedTaskPromise;
    if (requestId !== projectLoadRequestId) return;

    // Модалка уже открыта; теперь можно спокойно подготовить её доску в фоне экрана.
    if (linkedTaskLookup) {
      await prepareLinkedTaskBoard(linkedTaskLookup, linkedTaskRequestId);
      if (requestId !== projectLoadRequestId) return;
    } else {
      await openBoardFromRoute();
      if (requestId !== projectLoadRequestId) return;
    }

    // После загрузки переключаем WebSocket на выбранную доску нового проекта.
    if (selectedBoardId.value) {
      boardSocket.joinBoard(selectedBoardId.value);
    }

    // Показываем каркас страницы до загрузки карточек, чтобы измерить viewport.
    state.isInitialLoading = false;
    await nextTick();
    setupViewportObserver();
    await initializeViewportLoading();
  } finally {
    // Устаревший запрос не должен скрывать loader более нового проекта.
    if (requestId === projectLoadRequestId) {
      state.isInitialLoading = false;
    }
  }
};

onMounted(async () => {
  document.addEventListener('click', closeColumnMenu);
  document.addEventListener('visibilitychange', handleBoardVisibility);
  window.addEventListener('online', handleBoardVisibility);
  // Резервное чтение нужно только при потере связи; join/resync восстанавливают пропущенные события.
  reconciliationInterval = setInterval(handleBoardFallback, 30000);
  // WebSocket создаётся один раз, а при смене проекта меняется только комната.
  boardSocket.connect();
  setupWsHandlers();
  await loadProjectPage(projectId.value);
  if (reconciliationPending) scheduleBoardReconciliation(true);
});
onUnmounted(() => {
  // Закрытое окно не продолжает загрузку и не открывает карточку поздним ответом.
  projectLoadRequestId += 1;
  taskLinkRequestId += 1;
  taskOpenRequestId += 1;
  if (props.modalOnly) taskBoardStore.resetProjectState();
  stopDragScroll();
  pageDisposed = true;
  if (reconciliationTimer) clearTimeout(reconciliationTimer);
  if (reconciliationInterval) clearInterval(reconciliationInterval);
  document.removeEventListener('visibilitychange', handleBoardVisibility);
  window.removeEventListener('online', handleBoardVisibility);
  // Очищаем DOM-наблюдатели и отложенный поиск вместе со страницей.
  document.removeEventListener('click', closeColumnMenu);
  viewportResizeObserver?.disconnect();
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer);
  }
});

watch(
  () => projectId.value,
  async value => {
    // Vue Router переиспользует компонент для другого id, поэтому перезагружаем данные.
    await loadProjectPage(Number(value));
  }
);

watch(
  () => route.query.task,
  async () => {
    // Во время загрузки инвалидируем старый ответ; loadProjectPage откроет актуальную ссылку.
    if (state.isInitialLoading) {
      taskLinkRequestId += 1;
      return;
    }
    await openTaskFromRoute(getRouteTaskId());
  }
);

watch(
  () => route.query.board,
  async () => {
    // Ссылка на задачу имеет приоритет: её существующий обработчик выбирает доску.
    if (state.isInitialLoading || getRouteTaskId()) return;

    await openBoardFromRoute();
    await replaceBoardQuery();
  }
);

watch(
  [
    selectedBoardId,
    isArchiveOverview,
    () => state.isInitialLoading,
    () => state.isBoardLoading,
    isResolvingBoardLink
  ],
  async () => {
    // Записываем завершённый выбор, а не временную первую доску во время загрузки.
    if (!state.isBoardLoading) await replaceBoardQuery();
  }
);

// === Drag & Drop колонок ===
/** Сохраняет перенос за ручку карточной колонки или за заголовок группы списка. */
const onDragStart = (id: number, e: DragEvent) => {
  if (!state.canDrag && taskView.value !== 'list') {
    e.preventDefault();
    return;
  }
  state.draggedId = id;
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(id));
  }
};

/** Снимает состояние переноса колонки и прокрутку, включая сброс на исходное место. */
const onDragEnd = () => {
  stopDragScroll();
  state.draggedId = null;
  state.dragOverId = null;
  state.canDrag = false;
};

const onDragOver = (id: number) => {
  if (state.draggedId !== null && state.draggedId !== id) {
    state.dragOverId = id;
  }
};

/** Меняет порядок через прежнюю операцию хранилища и очищает завершённый перенос. */
const onDrop = async (targetId: number) => {
  if (state.draggedId === null) return;
  const draggedId = state.draggedId;
  onDragEnd();
  if (draggedId === targetId) return;

  const result = await taskBoardStore.reorderColumns(draggedId, targetId);
  if (!result.ok) {
    showError(result.message);
  }
};

// === Drag & Drop задач между колонками и внутри ===
/** Начинает перенос задачи после преодоления порога движения мыши. */
const onTaskDragStart = (task: ITaskBoardTask) => {
  projectDragScroll.resetWheel();
  state.draggedTask = task;
};

/** Снимает подсветку и прокрутку после завершения или отмены переноса задачи. */
const onTaskDragEnd = () => {
  stopDragScroll();
  state.draggedTask = null;
  state.taskDragOverColumnId = null;
  state.taskDropTarget = null;
};

/** Выбирает место между задачами или конец колонки по прежним правилам. */
const onTaskDragOverBody = (
  columnId: number,
  clientY: number,
  columnBody: HTMLElement
): void => {
  if (!state.draggedTask || !highlightMoveColumn(columnId)) return;

  const wrappers = Array.from(
    columnBody.querySelectorAll<HTMLElement>('.task-card-wrapper')
  );
  const visibleTasks = getVisibleColumnTasks(columnId);
  const nextTaskIndex = wrappers.findIndex(
    wrapper => clientY < wrapper.getBoundingClientRect().top
  );
  const nextTask = visibleTasks[nextTaskIndex];

  // Над первой карточкой и в промежутках вставляем перед следующей карточкой.
  // Свободная область после последней карточки по-прежнему означает конец.
  state.taskDropTarget = nextTask
    ? { columnId, taskId: nextTask.id, position: 'before' }
    : null;
};

/** Выбирает прежнюю позицию задачи, а при переносе колонки подсвечивает её группу. */
const onTaskDragOverCard = (
  columnId: number,
  taskId: number,
  clientY: number,
  element: HTMLElement
): void => {
  if (!state.draggedTask) {
    // Строка останавливает всплытие, поэтому передаём цель колонки явно.
    onDragOver(columnId);
    return;
  }
  if (!highlightMoveColumn(columnId)) return;

  const rect = element.getBoundingClientRect();
  const midY = rect.top + rect.height / 2;
  let position: 'before' | 'after' = clientY < midY ? 'before' : 'after';

  if (state.draggedTask.columnId === columnId) {
    const columnTasks = getColumnTasks(columnId);
    const draggedIndex = columnTasks.findIndex(
      task => task.id === state.draggedTask?.id
    );
    const targetIndex = columnTasks.findIndex(task => task.id === taskId);

    // Для сортировки внутри колонки не требуем попадания в половину карточки:
    // движение вверх ставит перед целью, движение вниз — после неё.
    if (draggedIndex >= 0 && targetIndex >= 0) {
      position = draggedIndex > targetIndex ? 'before' : 'after';
    }
  }

  state.taskDropTarget = { columnId, taskId, position };
};

const onTaskDragLeave = (columnId: number, event: DragEvent) => {
  const relatedTarget = event.relatedTarget as HTMLElement | null;
  const currentTarget = event.currentTarget as HTMLElement;
  if (relatedTarget && currentTarget.contains(relatedTarget)) return;
  if (state.taskDragOverColumnId === columnId) {
    state.taskDragOverColumnId = null;
    state.taskDropTarget = null;
  }
};

/** Находит прежнюю цель вставки под мышью, в том числе после прокрутки без движения. */
const updateTaskPointerTarget = (x: number, y: number): void => {
  updateDragScroll(x, y);
  const target = document.elementFromPoint(x, y);
  const column = target?.closest<HTMLElement>('[data-task-column-id]');
  if (!target || !column || !columnsRef.value?.contains(column)) {
    state.taskDragOverColumnId = null;
    state.taskDropTarget = null;
    return;
  }
  const columnId = Number(column.dataset.taskColumnId);
  const wrapper = target.closest<HTMLElement>('[data-task-id]');
  if (wrapper) {
    onTaskDragOverCard(columnId, Number(wrapper.dataset.taskId), y, wrapper);
    return;
  }
  const body =
    target.closest<HTMLElement>('.board-column__header') ||
    columnBodyElements.get(columnId);
  if (body) onTaskDragOverBody(columnId, y, body);
};

const taskPointerDrag = useTaskPointerDrag({
  onMove: updateTaskPointerTarget,
  onDrop: () => {
    if (state.taskDragOverColumnId !== null)
      void onTaskDrop(state.taskDragOverColumnId);
  },
  onEnd: onTaskDragEnd
});

watch(selectedBoardId, () => taskPointerDrag.cancel());

/** Передаёт серверную позицию цели, включая скрытые фильтром и ещё не загруженные задачи. */
const onTaskDrop = async (columnId: number) => {
  if (!state.draggedTask) return;

  const draggedTask = state.draggedTask;
  if (!canMoveWithinBoard(draggedTask, columnId)) {
    onTaskDragEnd();
    showWarning('Недостаточно прав для переноса задачи между этими колонками.');
    return;
  }
  const columnTasks = getColumnTasks(columnId);

  // Сервер ограничивает позицию длиной всей колонки; без цели сохраняем перенос в конец.
  let insertOrder = Number.MAX_SAFE_INTEGER;

  if (state.taskDropTarget && state.taskDropTarget.columnId === columnId) {
    const targetTask = columnTasks.find(
      task => task.id === state.taskDropTarget?.taskId
    );
    if (targetTask) {
      insertOrder = targetTask.order;
      if (state.taskDropTarget.position === 'after') insertOrder += 1;
    }
  }

  // Убираем задачу из старого списка (если перенос внутри колонки — корректируем индекс)
  if (draggedTask.columnId === columnId && draggedTask.order < insertOrder)
    insertOrder -= 1;

  state.draggedTask = null;
  state.taskDragOverColumnId = null;
  state.taskDropTarget = null;

  const result = await taskBoardStore.moveTaskOptimistic(
    draggedTask.id,
    columnId,
    insertOrder
  );
  if (!result.ok) {
    showError(result.message);
  }
};

const handleTaskFieldUpdate = async (
  taskId: number,
  field: string,
  value: unknown
) => {
  const result = await taskBoardStore.updateTaskFieldOptimistic(
    taskId,
    field,
    value
  );
  if (!result.ok) {
    showError(result.message);
  }
};

// === Задачи ===
/** Проверяет создание для текущего участника, в том числе для контроллеров. */
function canCreateInColumn(columnId: number): boolean {
  return canCreateProjectTask(
    selectedBoardTaskPermissions.value,
    taskBoardProjectsStore.currentBoardUserId,
    columnId
  );
}

/** Колонка без права переноса не подсвечивается как доступная цель. */
function highlightMoveColumn(columnId: number): boolean {
  const task = state.draggedTask;
  const allowed = task !== null && canMoveWithinBoard(task, columnId);

  if (!allowed) state.taskDropTarget = null;
  state.taskDragOverColumnId = allowed ? columnId : null;

  return allowed;
}

/** Порядок внутри колонки не считается выходом или входом. */
function canMoveWithinBoard(task: ITaskBoardTask, columnId: number): boolean {
  if (task.columnId === columnId) return true;
  if (task.columnId === null) return false;
  const roles = getProjectTaskRoles(
    task,
    taskBoardProjectsStore.currentBoardUserId
  );
  const permissions = selectedBoardTaskPermissions.value;

  return (
    canMoveProjectTask(
      permissions,
      roles,
      'moveFromColumnIds',
      task.columnId
    ) && canMoveProjectTask(permissions, roles, 'moveToColumnIds', columnId)
  );
}

const openCreateTask = (columnId: number): void => {
  if (!canCreateInColumn(columnId)) return;
  taskOpenRequestId += 1;
  pendingTaskOpenId = null;
  state.editingTask = null;
  state.taskProjectId = projectId.value;
  state.taskBoardId = selectedBoardId.value;
  state.taskColumnId = columnId;
  state.isTaskModalOpen = true;
};

const openEditTask = (task: ITaskBoardTask) => {
  void openTaskModal(task);
};

const closeTaskModal = () => {
  void closeTaskLinkModal('task');
};

/** Сохраняет задачу и блокирует повторную отправку до ответа API. */
const handleCreateTask = async (payload: ITaskSavePayload): Promise<void> => {
  if (state.isTaskSaving) {
    return;
  }

  state.isTaskSaving = true;
  const columnId = payload.columnId as number;
  const targetLocation = payload.location;
  const targetColumnId = targetLocation.columnId || columnId;
  const isCrossProject = targetLocation.projectId !== projectId.value;
  const taskPayload: ITaskFormPayload = {
    title: payload.title,
    // Для существующей задачи не отправляем нетронутое описание.
    ...(!state.editingTask || payload.descriptionChanged
      ? { description: payload.description }
      : {}),
    priority: payload.priority,
    approvalStatus: payload.approvalStatus,
    dueDate: payload.dueDate,
    startDate: payload.startDate,
    customAttributeValues: isCrossProject ? {} : payload.customAttributeValues,
    linkedEntity: payload.linkedEntity,
    controllerIds: payload.controllerIds,
    responsibleIds: payload.responsibleIds,
    timeNormMinutes: payload.timeNormMinutes,
    assigneeIds: payload.assigneeIds || [],
    tags: isCrossProject ? [] : payload.tags || []
  };

  const draftContext = getTaskDraftContext();

  try {
    const result = state.editingTask
      ? await taskBoardStore.updateTask(state.editingTask.id, taskPayload)
      : state.pendingParentTaskId || payload.parentTaskId
        ? await taskBoardStore.createSubtask(
            Number(state.pendingParentTaskId || payload.parentTaskId),
            taskPayload
          )
        : await taskBoardStore.createTask(targetColumnId, taskPayload);

    if (!result.ok) {
      showError(result.message);
      return;
    }

    if (state.editingTask && state.editingTask.columnId !== targetColumnId) {
      const moveResult = await taskBoardStore.relocateTask(
        state.editingTask.id,
        targetColumnId,
        targetLocation.boardId
      );
      if (!moveResult.ok) {
        showError(moveResult.message);
        return;
      }
    }

    if (payload.locationFallbackUsed) {
      showWarning(
        'Выбрана не вся цепочка расположения. Расположение задачи не изменилось.'
      );
    }

    state.pendingParentTaskId = null;
    closeTaskModal();
    void clearDraftSilently(draftContext);
  } finally {
    state.isTaskSaving = false;
  }
};

const openSubtask = (taskId: number) => {
  const task = tasks.value.find(t => t.id === taskId);
  if (task) {
    void openTaskModal(task);
  }
};

const createSubtask = (parentTaskId: number): void => {
  const parentTask = tasks.value.find(t => t.id === parentTaskId);
  if (!parentTask) return;
  if (parentTask.parentTaskId) {
    showError('Для подзадачи нельзя создать вложенную подзадачу');
    return;
  }
  state.pendingParentTaskId = parentTaskId;
  state.subtaskEditingTask = null;
  state.subtaskProjectId = state.taskProjectId ?? projectId.value;
  state.subtaskBoardId = state.taskBoardId ?? selectedBoardId.value;
  state.subtaskColumnId = parentTask.columnId;
  state.isSubtaskModalOpen = true;
};

const closeSubtaskModal = () => {
  void closeTaskLinkModal('subtask');
};

/** Возвращает задачу из текущей страницы или подгружает её иерархию по прямому ID. */
const ensureTaskLoaded = async (
  taskId: number
): Promise<ITaskBoardTask | null> => {
  // Уже загруженная карточка не требует дополнительного HTTP-запроса.
  const loadedTask = tasks.value.find(task => task.id === taskId);
  if (loadedTask) return loadedTask;

  const lookupResult = await taskBoardStore.fetchTaskById(taskId);
  if (!lookupResult.ok || !lookupResult.data) {
    // Ошибка объясняет, почему переход по номеру родителя не выполнен.
    showError(lookupResult.message);
    return null;
  }

  // Добавляем только отсутствующие элементы, сохраняя текущие реактивные ссылки.
  const missingTasks = lookupResult.data.tasks.filter(
    task => !tasks.value.some(loaded => loaded.id === task.id)
  );
  taskBoardStore.tasks.push(...missingTasks);
  return tasks.value.find(task => task.id === taskId) || lookupResult.data.task;
};

/** Открывает родительскую задачу, даже если она находится за пределами загруженной страницы. */
const openParentTask = async (parentId: number): Promise<void> => {
  // Новый родитель мог быть выбран из полного списка доски и ещё не попасть в колонку.
  const parent = await ensureTaskLoaded(parentId);
  if (!parent) return;

  if (state.editingTask?.id === parentId) {
    // Возвращаемся из подзадачи в уже открытого родителя без дублирования модалки.
    void replaceTaskQuery(parentId);
    closeSubtaskModal();
    return;
  }

  // Любой корневой родитель открывается как основная задача, а не как вложенная модалка.
  await openTaskModal(parent);
};

/** Сохраняет подзадачу и блокирует повторную отправку до ответа API. */
const handleSaveSubtask = async (payload: ITaskSavePayload): Promise<void> => {
  if (state.isSubtaskSaving) {
    return;
  }

  state.isSubtaskSaving = true;
  const subtaskPayload: ITaskFormPayload = {
    title: payload.title,
    // Для существующей подзадачи не отправляем нетронутое описание.
    ...(!state.subtaskEditingTask || payload.descriptionChanged
      ? { description: payload.description }
      : {}),
    priority: payload.priority,
    approvalStatus: payload.approvalStatus,
    dueDate: payload.dueDate,
    startDate: payload.startDate,
    customAttributeValues: payload.customAttributeValues,
    linkedEntity: payload.linkedEntity,
    controllerIds: payload.controllerIds,
    responsibleIds: payload.responsibleIds,
    timeNormMinutes: payload.timeNormMinutes,
    assigneeIds: payload.assigneeIds || [],
    tags: payload.tags || []
  };

  const draftContext = getSubtaskDraftContext();
  const editingSubtaskId = state.subtaskEditingTask?.id ?? null;
  const previousColumnId = state.subtaskEditingTask?.columnId ?? null;
  const targetColumnId = payload.location.columnId || previousColumnId;

  try {
    const result = state.subtaskEditingTask
      ? await taskBoardStore.updateTask(
          state.subtaskEditingTask.id,
          subtaskPayload
        )
      : await taskBoardStore.createSubtask(
          Number(state.pendingParentTaskId || payload.parentTaskId),
          subtaskPayload
        );

    if (!result.ok) {
      showError(result.message);
      return;
    }

    if (
      editingSubtaskId &&
      targetColumnId &&
      previousColumnId !== targetColumnId
    ) {
      const moveResult = await taskBoardStore.moveTaskOptimistic(
        editingSubtaskId,
        targetColumnId,
        0
      );
      if (!moveResult.ok) {
        showError(moveResult.message);
        return;
      }
    }

    if (payload.locationFallbackUsed) {
      showWarning(
        'Колонка выбрана не полностью. Расположение подзадачи не изменилось.'
      );
    }

    state.pendingParentTaskId = null;
    closeSubtaskModal();
    void clearDraftSilently(draftContext);
  } finally {
    state.isSubtaskSaving = false;
  }
};

const updateSubtaskField = async (
  taskId: number,
  field: string,
  value: unknown
) => {
  const task = tasks.value.find(t => t.id === taskId);
  if (task && field in task) {
    await handleTaskFieldUpdate(taskId, field, value);
  }
};

/** Изменяет родителя листовой задачи, не подменяя открытый контекст модальных окон. */
const handleTaskParentChange = async (
  taskId: number,
  parentTaskId: number
): Promise<void> => {
  const task = tasks.value.find(item => item.id === taskId);
  if (!task) {
    showError('Задача не найдена');
    return;
  }

  // Клиент повторяет главное бизнес-ограничение до отправки запроса.
  if (tasks.value.some(item => item.parentTaskId === taskId)) {
    showError('Нельзя изменить родителя задачи, у которой есть подзадачи');
    return;
  }

  const hadParent = Boolean(task.parentTaskId);
  const result = await taskBoardStore.changeTaskParent(taskId, parentTaskId);
  if (!result.ok || !result.data) {
    showError(result.message);
    return;
  }

  showSuccess(
    hadParent ? 'Родительская задача изменена' : 'Задача прикреплена'
  );
};

/** Разводит выбор нового родителя и подтверждаемый сценарий открепления. */
const requestTaskParentChange = (
  taskId: number,
  parentTaskId: number | null
): void => {
  if (parentTaskId === null) {
    // Существующее подтверждение открепления остаётся обязательным.
    askDetachTask(taskId);
    return;
  }

  // Прикрепление выполняется сразу после явного выбора задачи в фильтре.
  void handleTaskParentChange(taskId, parentTaskId);
};

const handleDetachSubtask = async (taskId: number) => {
  const task = tasks.value.find(item => item.id === taskId);
  if (!task?.parentTaskId) {
    showError('Подзадача не найдена');
    return;
  }

  const result = await taskBoardStore.detachSubtask(taskId);
  if (!result.ok) {
    showError(result.message);
    return;
  }

  state.pendingParentTaskId = null;
  const detachedTask =
    tasks.value.find(item => item.id === taskId) || result.data;

  if (!detachedTask) {
    showError('Не удалось открыть откреплённую задачу');
    return;
  }

  await openTaskModal(detachedTask);
};

const askDetachTask = (taskId: number) => {
  const task = tasks.value.find(item => item.id === taskId);
  if (!task?.parentTaskId) {
    showError('Подзадача не найдена');
    return;
  }
  if (tasks.value.some(item => item.parentTaskId === taskId)) {
    showError('Нельзя открепить задачу, у которой есть подзадачи');
    return;
  }

  state.detachingTaskId = taskId;
  if (state.isSubtaskModalOpen) {
    closeSubtaskModal();
  } else {
    closeTaskModal();
  }
  state.isDetachTaskConfirmOpen = true;
};

const closeDetachTaskConfirm = () => {
  state.isDetachTaskConfirmOpen = false;
  state.detachingTaskId = null;
};

const confirmDetachTask = async () => {
  if (state.detachingTaskId !== null) {
    await handleDetachSubtask(state.detachingTaskId);
  }

  closeDetachTaskConfirm();
};

const askDeleteTask = (taskNumber: number) => {
  state.deletingTaskNumber = taskNumber;
  if (state.isSubtaskModalOpen) {
    closeSubtaskModal();
  } else {
    closeTaskModal();
  }
  state.isDeleteTaskConfirmOpen = true;
};

const confirmDeleteTask = async () => {
  if (state.deletingTaskNumber !== null) {
    const task = tasks.value.find(
      t => t.taskNumber === state.deletingTaskNumber
    );
    if (task) {
      const result = await taskBoardStore.deleteTask(task.id);
      if (!result.ok) {
        showError(result.message);
      }
    }
  }
  state.isDeleteTaskConfirmOpen = false;
  state.deletingTaskNumber = null;
};
const { startThisTour } = useTour('project-page-tour', projectPageTour);
</script>

<style scoped>
.project-page__archive-boards {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  justify-content: center;
  flex-shrink: 0;
}

:global(html:has(.project-page)),
:global(body:has(.project-page)) {
  overflow: hidden;
}

.project-page__initial-skeleton {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  height: calc(100vh - 159px);
  box-sizing: border-box;
}

.project-page__initial-filters {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 50px;
  flex-shrink: 0;
  overflow: hidden;
}

.project-page__initial-filters > * {
  height: 40px;
  flex-shrink: 0;
  border-radius: 5px;
}

.project-page__initial-settings {
  width: 45px;
}

.project-page__initial-search {
  width: 263px;
}

.project-page__initial-view {
  width: 90px;
}

.project-page__initial-filter {
  width: 175px;
}

.project-page__initial-project {
  width: 240px;
}

.project-page__initial-content {
  display: flex;
  gap: 10px;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.project-page__initial-sidebar {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  width: 263px;
  height: 100%;
  flex-shrink: 0;
  background: var(--surface-overlay);
  border-radius: 5px;
}

.project-page__initial-add-board {
  height: 40px;
  flex-shrink: 0;
  margin-bottom: 4px;
  border-radius: 5px;
}

.project-page__initial-columns {
  display: flex;
  gap: 12px;
  min-width: 0;
  flex: 1;
  overflow: hidden;
}

.project-page__initial-column,
.project-page__board-column-skeleton {
  width: 300px;
  height: 100%;
  flex-shrink: 0;
  border-radius: 5px;
}

.project-page__board-skeletons {
  display: flex;
  gap: 12px;
  height: 100%;
}

/* В проекте блоки фильтров разделены тем же отступом, что и доски с задачами. */
.project-page__filters.task-board-filters {
  gap: 10px;
}

/* Основной контент */
.project-page {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  height: calc(100vh - 219px);
  margin-top: 10px;
  overflow: hidden;
}

/* Ареа колонок */
.project-page__columns {
  flex: 1;
  min-width: 0;
  display: flex;
  gap: 12px;
  align-items: flex-start;
  height: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 4px;
  position: relative;
  z-index: 2;
}

.project-page__content-wrap {
  width: var(--task-board-sidebar-width, 263px);
  flex-shrink: 0;
  height: 100%;
  min-height: 0;
  position: relative;
  z-index: 1;
  background: var(--surface-overlay);
  border-radius: 5px;
  transition: width 0.25s ease;
}

.project-page__content-wrap--collapsed {
  width: 64px;
}

.project-page__content {
  width: 100%;
  flex-shrink: 0;
  box-sizing: border-box;
  background: var(--surface-input-primary);
  border-radius: 5px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  transition:
    padding 0.25s ease,
    background-color 0.25s ease;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.project-page__content::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
  background: transparent;
}

.project-page__content::-webkit-scrollbar-thumb {
  background: transparent;
}

.project-page__content--collapsed {
  padding: 10px 6px;
}

.project-page__collapse-button {
  position: absolute;
  right: -10px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  box-shadow: 0 0 22px 0 #00000012;
  border-radius: 50%;
  background-color: var(--surface-overlay);
  cursor: pointer;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 4;
  transition: all 0.2s ease;
  background-color: var(--surface-overlay);
  color: var(--text-primary);
}

.project-page__collapse-button:hover {
  background: var(--table-surface-hover);
}

/* Тулбар с кнопкой */
.project-page__toolbar {
  display: flex;
  align-items: center;
  width: 100%;
  height: 40px;
  flex-shrink: 0;
  transition: opacity 0.2s ease;
}

.project-page__toolbar--collapsed {
  justify-content: center;
}

.project-page__toolbar :deep(.button-yui-kit) {
  width: 100%;
  height: 40px;
  justify-content: center;
}

.project-page__toolbar
  :deep(.project-page__add-board-button--collapsed.button-yui-kit) {
  width: 40px;
  min-width: 40px;
  padding-inline: 0;
  gap: 0 !important;
}

/* Список досок */
.project-page__boards {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 8px;
  padding-bottom: 11px;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  transition: opacity 0.2s ease;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.project-page__board-skeleton {
  width: 100%;
  min-height: 65px;
  flex-shrink: 0;
  border-radius: 5px;
}

.project-page__content--collapsed .project-page__board-skeleton {
  width: 40px;
  min-height: 40px;
}

.project-page__content--collapsed .project-page__boards {
  align-self: center;
  width: 40px;
}

.project-page__boards::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
  background: transparent;
}

.project-page__boards::-webkit-scrollbar-thumb {
  background: transparent;
}

/* Карточка доски */
.board-item {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 100%;
  height: 65px;
  background: var(--surface-input-secondary);
  border-radius: 5px;
  border: 1px solid transparent;
  padding: 10px;
  cursor: pointer;
  transition: border-color 0.15s;
  box-sizing: border-box;
}

.board-item--collapsed {
  align-items: center;
  justify-content: center;
  width: 40px;
  min-width: 40px;
  height: 40px;
  padding: 10px;
}

.board-item--overview {
  font: inherit;
  color: inherit;
  text-align: start;
}

.board-item:hover {
  border-color: var(--border-hover);
}

.board-item--active {
  border-color: var(--border-hover);
}

.board-item--drag-over {
  border-color: #4d8cf5;
  background: #eef4ff;
}

.board-item--active .board-item__menu-btn {
  opacity: 0;
}

/* Заголовок карточки */
.board-item__header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.board-item--collapsed .board-item__header {
  justify-content: center;
  width: 100%;
  margin: 0;
}

/* Аватар-буква */
.board-item__avatar {
  width: 25px;
  height: 20px;
  border-radius: 5px;
  background: var(--surface-brand);
  color: var(--text-link);
  font-size: 10px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding: 2.5px;
  letter-spacing: 0.5px;
  box-sizing: border-box;
}

.board-item__title {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.board-item__menu-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.15s;
  border-radius: 4px;
  flex-shrink: 0;
  margin-left: auto;
}

.board-item:hover .board-item__menu-btn {
  opacity: 1;
}

.board-item__menu-btn:hover {
  background: var(--surface-input-secondary);
}

/* Футер карточки */
.board-item__footer {
  display: flex;
  align-items: center;
  gap: 6px;
}

.board-item__date {
  font-size: 12px;
  color: var(--text-primary);
  background: var(--surface-overlay);
  border-radius: 5px;
  padding: 2px 4px;
}

.board-item__tasks {
  font-size: 12px;
  color: var(--text-secondary);
}

/* Пустое состояние */
.project-page__empty {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  padding: 32px;
  box-sizing: border-box;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-align: center;
}

.project-page__empty-icon {
  display: inline-flex;
  margin-bottom: 6px;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary, var(--text-secondary));
  filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.9));
  opacity: 0.28;
}

.project-page__empty-title {
  margin: 0;
  color: var(--text-secondary, var(--text-secondary));
  font-size: 18px;
  font-weight: 500;
  line-height: 24px;
  opacity: 0.56;
  text-shadow:
    0 1px 0 rgba(255, 255, 255, 0.95),
    0 -1px 0 rgba(24, 24, 24, 0.06);
  text-wrap: balance;
}

.project-page__empty-description {
  max-width: 360px;
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 20px;
  opacity: 0.62;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.9);
}

/* === Колонки === */

.board-column--add {
  height: auto;
}

.board-column--dragging {
  opacity: 0.4;
}

.board-column--drag-over > .board-column__header {
  outline: 2px solid var(--border-hover);
  outline-offset: 2px;
}

.board-column__task-skeleton {
  width: 100%;
  min-height: 112px;
  flex-shrink: 0;
  border-radius: 5px;
}

.task-card-wrapper--drop-before::before {
  content: '';
  position: absolute;
  top: -4px;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--border-hover);
  border-radius: 2px;
  z-index: 5;
}

.task-card-wrapper--drop-after::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--border-hover);
  border-radius: 2px;
  z-index: 5;
}

.board-column__drag {
  color: var(--text-disabled);
  cursor: grab;
  flex-shrink: 0;

  &:active {
    cursor: grabbing;
  }
}

.board-column__title-input {
  flex: 1;
  font-size: 14px;
  font-weight: 400;
  color: var(--text-primary);
  border: 1px solid var(--text-brand, #548cf6);
  outline: none;
  background: transparent;
  padding: 7px 4px;
  margin: -8px 0;
  min-width: 0;
  border-radius: 4px;
}

/* Плашка «Добавить колонку» */
.board-column__add-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 50px;
  border-radius: 5px;
  border: 1px dashed var(--text-disabled);
  background: transparent;
  padding: 13px 15px;
  cursor: pointer;
  font-weight: 700;
  font-size: 14px;
  color: var(--text-disabled);
  white-space: nowrap;
  transition:
    background 0.15s,
    border-color 0.15s,
    color 0.15s;
  box-sizing: border-box;
}

.board-column__add-btn:hover {
  background: var(--surface-overlay);
  border-color: var(--border-hover);
  color: var(--border-hover);
}

.board-column__add-icon {
  flex-shrink: 0;
  color: inherit;
}

/* Инпут создания колонки */
.board-column__add-input {
  width: 100%;
  height: 50px;
  border-radius: 5px;
  border: 1px solid var(--border-hover);
  background: var(--surface-overlay);
  padding: 13px 15px;
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
  outline: none;
  box-sizing: border-box;
  caret-color: var(--text-brand);
}

.board-column__add-input::placeholder {
  color: var(--text-disabled);
  font-weight: 400;
}

/* === Popover \u043d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438 \u043a\u043e\u043b\u043e\u043d\u043a\u0438 === */
.column-popover__divider {
  border: none;
  border-top: 1px solid var(--border-table, #e8e8e8);
  margin: 12px 0 10px;
}

/* Режим списка использует те же колонки и карточки с общей вертикальной прокруткой. */
.project-page__columns--list {
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  margin-inline-end: 0;
  overflow-x: hidden;
  overflow-y: auto;
  align-items: stretch;
}

.project-page__columns--list::-webkit-scrollbar {
  width: 3px;
}

.board-column--list {
  position: relative;
  width: 100%;
  height: auto;
  gap: 0;
  box-sizing: border-box;
  border: 0 solid transparent;
  border-radius: 5px;
}

.board-column--list .board-column__header {
  position: relative;
  height: 50px;
  box-sizing: border-box;
  padding-left: 15px;
  border: 0 solid transparent;
  border-radius: 5px 5px 0 0;
  background: var(--column-header-background, var(--surface-overlay));
  box-shadow: none;
  cursor: grab;
}

.board-column--list .board-column__action-btn {
  color: var(--text-input-disabled);
}

/* Разделитель не участвует в высоте заголовка и не сдвигает название. */
.board-column--list:not(.board-column--collapsed):has(
    > .board-column__body:not(:empty)
  )
  .board-column__header::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 5px;
  right: 0;
  height: 1px;
  background: var(--border-table, #e7e7e7);
  pointer-events: none;
}

/* Прямая полоса не образует диагональный стык с разделителями строк. */
.board-column--list .board-column__header::before,
.board-column--list .board-column__body::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 5px;
  background: var(--column-color, transparent);
  pointer-events: none;
}

.board-column--list .board-column__header::before {
  border-radius: 5px 0 0 0;
}

.board-column--list .board-column__body::before {
  border-radius: 0 0 0 5px;
}

.board-column--list .board-column__title-tooltip {
  flex: 0 1 auto;
}

.board-column--list .board-column__body {
  position: relative;
  flex: none;
  gap: 0;
  min-height: 0;
  margin: 0;
  padding: 0 0 0 5px;
  /* Цвет остаётся прозрачным и во время переключения обратно на карточки. */
  border: 0 solid transparent;
  border-radius: 0 0 5px 5px;
  overflow: visible;
}

.board-column--list .board-column__body--drag-over {
  outline: 1px dashed var(--border-hover);
  outline-offset: -1px;
}

.board-column--list .board-column__task-skeleton {
  height: 50px;
  min-height: 50px;
  border-radius: 0;
}

.board-column--list .task-card-wrapper:last-of-type :deep(.task-card--list) {
  border-bottom: 0;
  border-bottom-right-radius: 5px;
}

.board-column--list .column-popover {
  position: absolute;
  right: 0;
  top: 50px;
  width: 250px;
  box-sizing: border-box;
}

.board-column__collapse {
  display: flex;
  flex: 0 0 24px;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 4px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
}

.board-column__collapse[aria-expanded='true'] :deep(svg) {
  transform: rotate(90deg);
}

.board-column__collapse:focus-visible {
  outline: 2px solid var(--border-hover);
}

.board-column--collapsed .board-column__header,
.board-column--list:has(> .board-column__body:empty) .board-column__header {
  border-radius: 5px;
}

/* В списке нет карточного зазора: линия вставки лежит точно между строками. */
.board-column--list .task-card-wrapper--drop-before::before {
  top: -1px;
}

.board-column--list .task-card-wrapper--drop-after::after {
  bottom: -1px;
}

.board-column--collapsed .board-column__header::before,
.board-column--list:has(> .board-column__body:empty)
  .board-column__header::before {
  border-radius: 5px 0 0 5px;
}

.project-page__columns--list .board-column--add {
  width: 100%;
  height: auto;
}
</style>
