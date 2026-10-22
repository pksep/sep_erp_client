<template>
  <BasePage
    class="knowledge-base-page-shell"
    data-testid="KnowledgeBasePage"
    @unmount-support="startThisTour"
  >
    <template #title>{{ $tt('leftMenu.knowledgeBase') }}</template>

    <template #default>
      <div
        v-if="state.loading"
        aria-label="Загрузка базы знаний"
        class="knowledge-base-page knowledge-base-page--loading"
        data-testid="KnowledgeBasePage-Skeleton"
        role="status"
      >
        <aside class="knowledge-base-page__navigation-wrap">
          <div class="knowledge-base-page__navigation">
            <div class="knowledge-base-page__loading-toolbar">
              <YSkeleton class="knowledge-base-page__loading-search" />
              <YSkeleton class="knowledge-base-page__loading-create" />
            </div>
            <div class="knowledge-base-page__loading-navigation">
              <YSkeleton
                v-for="row in 8"
                :key="row"
                class="knowledge-base-page__loading-navigation-row"
                :class="{
                  'knowledge-base-page__loading-navigation-row--nested':
                    row % 3 === 0
                }"
              />
            </div>
          </div>
        </aside>

        <section class="knowledge-base-page__workspace">
          <div class="knowledge-base-page__document">
            <div class="knowledge-base-page__document-scroll">
              <div class="knowledge-base-page__document-skeleton">
                <YSkeleton
                  class="knowledge-base-page__document-skeleton-meta"
                />
                <YSkeleton
                  class="knowledge-base-page__document-skeleton-title"
                />
                <YSkeleton
                  v-for="line in 6"
                  :key="line"
                  class="knowledge-base-page__document-skeleton-line"
                  :class="{
                    'knowledge-base-page__document-skeleton-line--short':
                      line === 3 || line === 6
                  }"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      <div
        v-else-if="state.available"
        class="knowledge-base-page"
        data-testid="KnowledgeBasePage-Ready"
      >
        <aside
          class="knowledge-base-page__navigation-wrap"
          :class="{
            'knowledge-base-page__navigation-wrap--collapsed':
              state.isNavigationCollapsed
          }"
        >
          <button
            class="knowledge-base-page__collapse-button"
            type="button"
            :aria-label="
              state.isNavigationCollapsed
                ? 'Развернуть меню документов'
                : 'Свернуть меню документов'
            "
            @click="toggleNavigation"
          >
            <YIcon
              :name="
                state.isNavigationCollapsed ? 'chevron-right' : 'chevron-left'
              "
              :width="14"
            />
          </button>

          <div
            class="knowledge-base-page__navigation"
            data-tour-id="KnowledgeBase-Navigation"
            :class="{
              'knowledge-base-page__navigation--collapsed':
                state.isNavigationCollapsed
            }"
          >
            <div
              class="knowledge-base-page__toolbar"
              :class="{
                'knowledge-base-page__toolbar--collapsed':
                  state.isNavigationCollapsed
              }"
            >
              <YSearch
                v-if="!state.isNavigationCollapsed"
                v-model="state.search"
                class="knowledge-base-page__search"
                data-testid="KnowledgeBasePage-Search"
                height="40px"
                placeholder="Поиск"
                width="100%"
                :show-history="false"
              />

              <YSelectList
                class="knowledge-base-page__create-select"
                is-use-anchor
                :is-opened="state.isCreateMenuOpened"
                @change="handleCreateMenuChange"
              >
                <template #body="{ closeOpenList }">
                  <YButton
                    aria-label="Создать документ или раздел"
                    class="knowledge-base-page__create-button"
                    data-testid="KnowledgeBasePage-Create"
                    size="small"
                    type="primary"
                    :aria-expanded="state.isCreateMenuOpened"
                    @click="closeOpenList"
                  >
                    <YIcon height="16" name="plus" width="16" />
                  </YButton>
                </template>

                <template #options>
                  <div class="knowledge-base-page__create-options">
                    <button
                      class="knowledge-base-page__create-option"
                      data-testid="KnowledgeBasePage-CreateDocument"
                      type="button"
                      @click.stop="createDocument"
                    >
                      <span class="knowledge-base-page__create-option-icon">
                        <YIcon height="20" name="fileText" width="20" />
                      </span>
                      <span>Документ</span>
                    </button>
                    <button
                      class="knowledge-base-page__create-option"
                      data-testid="KnowledgeBasePage-CreateSection"
                      type="button"
                      @click.stop="createSection"
                    >
                      <span class="knowledge-base-page__create-option-icon">
                        <YIcon height="20" name="folder" width="20" />
                      </span>
                      <span>Раздел</span>
                    </button>
                  </div>
                </template>
              </YSelectList>
            </div>

            <div
              v-if="state.draggedItemId"
              aria-label="Перенести в корень"
              class="knowledge-base-page__root-drop-target"
              data-testid="KnowledgeBasePage-RootDropTarget"
              :class="{
                'knowledge-base-page__root-drop-target--active':
                  state.dropTargetItemId === ROOT_DROP_TARGET_ID
              }"
              @dragleave="handleNavigationRootDragLeave($event)"
              @dragover.prevent.stop="handleNavigationRootDragOver($event)"
              @drop.prevent.stop="handleNavigationRootDrop"
            />

            <div
              class="knowledge-base-page__documents"
              data-testid="KnowledgeBasePage-Documents"
              @dragleave="handleNavigationRootDragLeave($event)"
              @dragover.prevent="handleNavigationRootDragOver($event)"
              @drop.prevent.stop="handleNavigationRootDrop"
              @scroll.passive="handleNavigationScroll"
            >
              <button
                v-if="state.navigationItems.length"
                class="knowledge-base-page__favorites"
                data-testid="KnowledgeBasePage-Favorites"
                type="button"
                :aria-expanded="state.isFavoritesExpanded"
                @click="state.isFavoritesExpanded = !state.isFavoritesExpanded"
              >
                <YIcon height="16" name="star" width="16" />
                <span class="knowledge-base-page__favorites-title">
                  Избранное
                </span>
                <YIcon
                  class="knowledge-base-page__favorites-arrow"
                  height="12"
                  width="12"
                  :name="
                    state.isFavoritesExpanded ? 'chevron-down' : 'chevron-right'
                  "
                />
              </button>

              <template v-if="state.isFavoritesExpanded">
                <div
                  v-for="item in favoriteNavigationItems"
                  :key="`favorite-${item.id}`"
                  class="knowledge-base-page__navigation-item knowledge-base-page__navigation-item--favorite"
                  data-testid="KnowledgeBasePage-FavoriteItem"
                  role="button"
                  tabindex="0"
                  :aria-grabbed="state.draggedItemId === item.id"
                  :class="{
                    'knowledge-base-page__navigation-item--selected':
                      state.selectedItemId === item.id,
                    'knowledge-base-page__navigation-item--dragging':
                      state.draggedItemId === item.id,
                    'knowledge-base-page__navigation-item--drop-target':
                      state.dropTargetItemId === item.id,
                    'knowledge-base-page__navigation-item--menu-open':
                      state.navigationMenuItemId ===
                      getNavigationMenuKey(item, true)
                  }"
                  :draggable="
                    Boolean(item.title.trim()) &&
                    !state.isNavigationMovePending &&
                    !isSectionEditing(item, true)
                  "
                  @click="selectNavigationItem(item)"
                  @dragend="resetNavigationDragState"
                  @dragleave="handleNavigationItemDragLeave(item, $event)"
                  @dragover.prevent.stop="
                    handleNavigationItemDragOver(item, $event)
                  "
                  @dragstart.stop="handleNavigationItemDragStart(item, $event)"
                  @drop.prevent.stop="handleNavigationItemDrop(item)"
                  @keydown.enter="selectNavigationItem(item)"
                >
                  <span class="knowledge-base-page__navigation-item-icon">
                    <YIcon
                      height="16"
                      width="16"
                      :name="item.type === 'section' ? 'folder' : 'fileText'"
                    />
                  </span>
                  <input
                    v-if="
                      item.type === 'section' && isSectionEditing(item, true)
                    "
                    v-model="item.title"
                    class="knowledge-base-page__section-title-input"
                    :data-section-edit-key="getNavigationMenuKey(item, true)"
                    @blur="finishSectionEditing(item, true)"
                    @click.stop
                    @keydown.enter.prevent="finishSectionEditing(item, true)"
                    @keydown.esc.prevent="cancelSectionEditing(item, true)"
                  />
                  <span
                    v-else
                    class="knowledge-base-page__navigation-item-title"
                  >
                    {{ item.title || 'Без названия' }}
                  </span>
                  <div class="knowledge-base-page__navigation-item-actions">
                    <button
                      aria-label="Создать вложенный элемент"
                      class="knowledge-base-page__navigation-item-action"
                      type="button"
                      @click.stop="createChildDocument(item)"
                    >
                      <YIcon height="16" name="plus" width="16" />
                    </button>
                    <YSelectList
                      class="knowledge-base-page__navigation-menu-select"
                      is-use-anchor
                      :is-opened="
                        state.navigationMenuItemId ===
                        getNavigationMenuKey(item, true)
                      "
                      @change="handleNavigationMenuChange(item, $event, true)"
                    >
                      <template #body="{ closeOpenList }">
                        <button
                          aria-label="Открыть меню элемента"
                          class="knowledge-base-page__navigation-item-action"
                          type="button"
                          :aria-expanded="
                            state.navigationMenuItemId ===
                            getNavigationMenuKey(item, true)
                          "
                          @click.stop="closeOpenList"
                        >
                          <YIcon height="16" name="moreVertical" width="16" />
                        </button>
                      </template>

                      <template #options>
                        <div class="knowledge-base-page__document-menu-options">
                          <button
                            class="knowledge-base-page__document-menu-option"
                            type="button"
                            @click.stop="openAccessSettings(item)"
                          >
                            <YIcon height="16" name="settings" width="16" />
                            <span>Настройки доступа</span>
                          </button>
                          <template v-if="item.type === 'section'">
                            <button
                              class="knowledge-base-page__document-menu-option"
                              type="button"
                              @click.stop="startSectionEditing(item, true)"
                            >
                              <YIcon height="16" name="editing" width="16" />
                              <span>Редактировать</span>
                            </button>
                            <button
                              class="knowledge-base-page__document-menu-option"
                              type="button"
                              @click.stop="
                                openNavigationItemArchiveConfirmation(item)
                              "
                            >
                              <YIcon
                                height="16"
                                name="deleteSmall"
                                width="16"
                              />
                              <span>В Архив</span>
                            </button>
                          </template>
                          <template v-else>
                            <button
                              class="knowledge-base-page__document-menu-option"
                              type="button"
                              @click.stop="copyNavigationItemLink(item)"
                            >
                              <YIcon height="16" name="link" width="16" />
                              <span>Копировать ссылку</span>
                            </button>
                            <button
                              class="knowledge-base-page__document-menu-option"
                              type="button"
                              :class="{
                                'knowledge-base-page__document-menu-option--favorite-active':
                                  item.isFavorite
                              }"
                              @click.stop="toggleNavigationItemFavorite(item)"
                            >
                              <YIcon height="16" name="star" width="16" />
                              <span>
                                {{
                                  item.isFavorite
                                    ? 'Убрать из избранного'
                                    : 'Добавить в избранное'
                                }}
                              </span>
                            </button>
                            <button
                              class="knowledge-base-page__document-menu-option"
                              type="button"
                              @click.stop="downloadNavigationItem(item, 'docx')"
                            >
                              <YIcon height="16" name="download" width="16" />
                              <span>Скачать DOCX</span>
                            </button>
                            <button
                              class="knowledge-base-page__document-menu-option"
                              type="button"
                              @click.stop="downloadNavigationItem(item, 'pdf')"
                            >
                              <YIcon height="16" name="download" width="16" />
                              <span>Скачать PDF</span>
                            </button>
                            <button
                              class="knowledge-base-page__document-menu-option"
                              type="button"
                              @click.stop="
                                openNavigationItemArchiveConfirmation(item)
                              "
                            >
                              <YIcon
                                height="16"
                                name="deleteSmall"
                                width="16"
                              />
                              <span>В Архив</span>
                            </button>
                          </template>
                        </div>
                      </template>
                    </YSelectList>
                  </div>
                </div>
              </template>

              <div
                v-for="item in renderedNavigationItems"
                :key="item.id"
                class="knowledge-base-page__navigation-item"
                data-testid="KnowledgeBasePage-NavigationItem"
                role="button"
                tabindex="0"
                :aria-grabbed="state.draggedItemId === item.id"
                :class="{
                  'knowledge-base-page__navigation-item--selected':
                    state.selectedItemId === item.id,
                  'knowledge-base-page__navigation-item--dragging':
                    state.draggedItemId === item.id,
                  'knowledge-base-page__navigation-item--drop-target':
                    state.dropTargetItemId === item.id,
                  'knowledge-base-page__navigation-item--menu-open':
                    state.navigationMenuItemId ===
                    getNavigationMenuKey(item, false)
                }"
                :draggable="
                  Boolean(item.title.trim()) &&
                  !state.isNavigationMovePending &&
                  !isSectionEditing(item, false)
                "
                :style="{
                  paddingLeft: `${state.isNavigationCollapsed ? 5 : 5 + item.depth * 16}px`
                }"
                @click="selectNavigationItem(item)"
                @dragend="resetNavigationDragState"
                @dragleave="handleNavigationItemDragLeave(item, $event)"
                @dragover.prevent.stop="
                  handleNavigationItemDragOver(item, $event)
                "
                @dragstart.stop="handleNavigationItemDragStart(item, $event)"
                @drop.prevent.stop="handleNavigationItemDrop(item)"
                @keydown.enter="selectNavigationItem(item)"
              >
                <span class="knowledge-base-page__navigation-item-icon">
                  <YIcon
                    height="16"
                    width="16"
                    :class="{
                      'knowledge-base-page__navigation-item-folder':
                        item.type === 'section',
                      'knowledge-base-page__navigation-item-favorite-icon':
                        item.type === 'document' && item.isFavorite
                    }"
                    :name="
                      item.type === 'section'
                        ? 'folder'
                        : item.isFavorite
                          ? 'star'
                          : 'fileText'
                    "
                  />
                </span>
                <input
                  v-if="
                    item.type === 'section' && isSectionEditing(item, false)
                  "
                  v-model="item.title"
                  class="knowledge-base-page__section-title-input"
                  :data-section-edit-key="getNavigationMenuKey(item, false)"
                  @blur="finishSectionEditing(item, false)"
                  @click.stop
                  @keydown.enter.prevent="finishSectionEditing(item, false)"
                  @keydown.esc.prevent="cancelSectionEditing(item, false)"
                />
                <span
                  v-else
                  class="knowledge-base-page__navigation-item-title"
                  :class="{
                    'knowledge-base-page__navigation-item-title--section':
                      item.type === 'section'
                  }"
                >
                  {{ item.title || 'Без названия' }}
                </span>
                <button
                  v-if="hasNavigationChildren(item)"
                  class="knowledge-base-page__section-toggle"
                  type="button"
                  :aria-label="
                    isNavigationItemExpanded(item)
                      ? 'Скрыть вложенные элементы'
                      : 'Показать вложенные элементы'
                  "
                  @click.stop="toggleNavigationItemExpansion(item)"
                >
                  <YIcon
                    height="12"
                    width="12"
                    :name="
                      isNavigationItemExpanded(item)
                        ? 'chevron-down'
                        : 'chevron-right'
                    "
                  />
                </button>
                <div class="knowledge-base-page__navigation-item-actions">
                  <button
                    aria-label="Создать вложенный элемент"
                    class="knowledge-base-page__navigation-item-action"
                    type="button"
                    @click.stop="createChildDocument(item)"
                  >
                    <YIcon height="16" name="plus" width="16" />
                  </button>
                  <YSelectList
                    class="knowledge-base-page__navigation-menu-select"
                    is-use-anchor
                    :is-opened="
                      state.navigationMenuItemId ===
                      getNavigationMenuKey(item, false)
                    "
                    @change="handleNavigationMenuChange(item, $event, false)"
                  >
                    <template #body="{ closeOpenList }">
                      <button
                        aria-label="Открыть меню элемента"
                        class="knowledge-base-page__navigation-item-action"
                        type="button"
                        :aria-expanded="
                          state.navigationMenuItemId ===
                          getNavigationMenuKey(item, false)
                        "
                        @click.stop="closeOpenList"
                      >
                        <YIcon height="16" name="moreVertical" width="16" />
                      </button>
                    </template>

                    <template #options>
                      <div class="knowledge-base-page__document-menu-options">
                        <button
                          class="knowledge-base-page__document-menu-option"
                          type="button"
                          @click.stop="openAccessSettings(item)"
                        >
                          <YIcon height="16" name="settings" width="16" />
                          <span>Настройки доступа</span>
                        </button>
                        <template v-if="item.type === 'section'">
                          <button
                            class="knowledge-base-page__document-menu-option"
                            type="button"
                            @click.stop="startSectionEditing(item, false)"
                          >
                            <YIcon height="16" name="editing" width="16" />
                            <span>Редактировать</span>
                          </button>
                          <button
                            class="knowledge-base-page__document-menu-option"
                            type="button"
                            @click.stop="
                              openNavigationItemArchiveConfirmation(item)
                            "
                          >
                            <YIcon height="16" name="deleteSmall" width="16" />
                            <span>В Архив</span>
                          </button>
                        </template>
                        <template v-else>
                          <button
                            class="knowledge-base-page__document-menu-option"
                            type="button"
                            @click.stop="copyNavigationItemLink(item)"
                          >
                            <YIcon height="16" name="link" width="16" />
                            <span>Копировать ссылку</span>
                          </button>
                          <button
                            class="knowledge-base-page__document-menu-option"
                            type="button"
                            :class="{
                              'knowledge-base-page__document-menu-option--favorite-active':
                                item.isFavorite
                            }"
                            @click.stop="toggleNavigationItemFavorite(item)"
                          >
                            <YIcon height="16" name="star" width="16" />
                            <span>
                              {{
                                item.isFavorite
                                  ? 'Убрать из избранного'
                                  : 'Добавить в избранное'
                              }}
                            </span>
                          </button>
                          <button
                            class="knowledge-base-page__document-menu-option"
                            type="button"
                            @click.stop="downloadNavigationItem(item, 'docx')"
                          >
                            <YIcon height="16" name="download" width="16" />
                            <span>Скачать DOCX</span>
                          </button>
                          <button
                            class="knowledge-base-page__document-menu-option"
                            type="button"
                            @click.stop="downloadNavigationItem(item, 'pdf')"
                          >
                            <YIcon height="16" name="download" width="16" />
                            <span>Скачать PDF</span>
                          </button>
                          <button
                            class="knowledge-base-page__document-menu-option"
                            type="button"
                            @click.stop="
                              openNavigationItemArchiveConfirmation(item)
                            "
                          >
                            <YIcon height="16" name="deleteSmall" width="16" />
                            <span>В Архив</span>
                          </button>
                        </template>
                      </div>
                    </template>
                  </YSelectList>
                </div>
              </div>

              <div
                v-if="hasMoreNavigationItems"
                aria-label="Загрузка следующей группы документов"
                class="knowledge-base-page__navigation-pagination"
                data-testid="KnowledgeBasePage-NavigationPaginationSkeleton"
                role="status"
              >
                <YSkeleton
                  v-for="row in 2"
                  :key="row"
                  class="knowledge-base-page__navigation-pagination-row"
                />
              </div>
            </div>
          </div>
        </aside>

        <section
          class="knowledge-base-page__workspace"
          data-tour-id="KnowledgeBase-Workspace"
        >
          <article
            v-if="state.isDocumentOpened"
            class="knowledge-base-page__document"
            data-testid="KnowledgeBasePage-Document"
          >
            <div class="knowledge-base-page__document-scroll">
              <div
                v-if="state.isDocumentLoading"
                aria-label="Загрузка документа"
                class="knowledge-base-page__document-skeleton"
                data-testid="KnowledgeBasePage-DocumentSkeleton"
                role="status"
              >
                <YSkeleton
                  class="knowledge-base-page__document-skeleton-meta"
                />
                <YSkeleton
                  class="knowledge-base-page__document-skeleton-title"
                />
                <YSkeleton
                  v-for="line in 6"
                  :key="line"
                  class="knowledge-base-page__document-skeleton-line"
                  :class="{
                    'knowledge-base-page__document-skeleton-line--short':
                      line === 3 || line === 6
                  }"
                />
              </div>

              <template v-else>
                <div class="knowledge-base-page__document-meta">
                  <p
                    class="knowledge-base-page__document-updated"
                    data-testid="KnowledgeBasePage-DocumentUpdated"
                  >
                    Обновлено {{ state.documentUpdatedAt }}
                  </p>

                  <div
                    v-if="selectedDocument?.serverId"
                    class="knowledge-base-page__document-actions"
                  >
                    <button
                      aria-label="Копировать ссылку на документ"
                      class="knowledge-base-page__document-action"
                      data-testid="KnowledgeBasePage-CopyLink"
                      type="button"
                      @click="copySelectedDocumentLink"
                    >
                      <YIcon height="24" name="link" width="24" />
                    </button>

                    <button
                      class="knowledge-base-page__document-action"
                      data-testid="KnowledgeBasePage-Favorite"
                      type="button"
                      :aria-label="
                        selectedDocument?.isFavorite
                          ? 'Убрать документ из избранного'
                          : 'Добавить документ в избранное'
                      "
                      :class="{
                        'knowledge-base-page__document-action--active':
                          selectedDocument?.isFavorite
                      }"
                      @click="toggleSelectedDocumentFavorite"
                    >
                      <YIcon height="24" name="star" width="24" />
                    </button>

                    <YSelectList
                      class="knowledge-base-page__document-menu-select"
                      is-use-anchor
                      :is-opened="state.isDocumentMenuOpened"
                      @change="handleDocumentMenuChange"
                    >
                      <template #body="{ closeOpenList }">
                        <button
                          aria-label="Другие действия с документом"
                          class="knowledge-base-page__document-action"
                          data-testid="KnowledgeBasePage-More"
                          type="button"
                          :aria-expanded="state.isDocumentMenuOpened"
                          @click="closeOpenList"
                        >
                          <YIcon height="24" name="moreVertical" width="24" />
                        </button>
                      </template>

                      <template #options>
                        <div class="knowledge-base-page__document-menu-options">
                          <button
                            class="knowledge-base-page__document-menu-option"
                            type="button"
                            @click.stop="openAccessSettings(selectedDocument)"
                          >
                            <YIcon height="16" name="settings" width="16" />
                            <span>Настройки доступа</span>
                          </button>
                          <button
                            class="knowledge-base-page__document-menu-option"
                            data-testid="KnowledgeBasePage-MenuCopyLink"
                            type="button"
                            @click.stop="copySelectedDocumentLink"
                          >
                            <YIcon height="16" name="link" width="16" />
                            <span>Копировать ссылку</span>
                          </button>
                          <button
                            class="knowledge-base-page__document-menu-option"
                            data-testid="KnowledgeBasePage-MenuFavorite"
                            type="button"
                            :class="{
                              'knowledge-base-page__document-menu-option--favorite-active':
                                selectedDocument?.isFavorite
                            }"
                            @click.stop="toggleSelectedDocumentFavorite"
                          >
                            <YIcon height="16" name="star" width="16" />
                            <span>
                              {{
                                selectedDocument?.isFavorite
                                  ? 'Убрать из избранного'
                                  : 'Добавить в избранное'
                              }}
                            </span>
                          </button>
                          <button
                            class="knowledge-base-page__document-menu-option"
                            data-testid="KnowledgeBasePage-MenuDownloadDocx"
                            type="button"
                            @click.stop="downloadSelectedDocument('docx')"
                          >
                            <YIcon height="16" name="download" width="16" />
                            <span>Скачать DOCX</span>
                          </button>
                          <button
                            class="knowledge-base-page__document-menu-option"
                            data-testid="KnowledgeBasePage-MenuDownloadPdf"
                            type="button"
                            @click.stop="downloadSelectedDocument('pdf')"
                          >
                            <YIcon height="16" name="download" width="16" />
                            <span>Скачать PDF</span>
                          </button>
                          <button
                            class="knowledge-base-page__document-menu-option"
                            data-testid="KnowledgeBasePage-MenuDelete"
                            type="button"
                            @click.stop="
                              openSelectedDocumentArchiveConfirmation
                            "
                          >
                            <YIcon height="16" name="deleteSmall" width="16" />
                            <span>В Архив</span>
                          </button>
                        </div>
                      </template>
                    </YSelectList>
                  </div>
                </div>

                <input
                  v-model="state.documentTitle"
                  aria-label="Заголовок документа"
                  class="knowledge-base-page__document-title"
                  data-testid="KnowledgeBasePage-DocumentTitle"
                  placeholder="Заголовок"
                  type="text"
                  @input="markDocumentUpdated"
                />

                <div class="knowledge-base-page__divider" />

                <Suspense>
                  <TiptapEditor
                    :key="collaborationEditorKey"
                    class="knowledge-base-page__document-description"
                    data-testid="KnowledgeBasePage-DocumentDescription"
                    placeholder="Описание"
                    media-slider
                    :collaboration="collaborationOptions"
                    :lazy-images="true"
                    :model-value="state.documentDescription"
                    :upload-fn="uploadDocumentContentFile"
                    @update:model-value="handleDocumentDescriptionUpdate"
                    @uploading-change="handleDocumentContentUploadingChange"
                  />

                  <template #fallback>
                    <div
                      aria-label="Загрузка редактора документа"
                      class="knowledge-base-page__editor-skeleton"
                      role="status"
                    >
                      <YSkeleton
                        v-for="line in 6"
                        :key="line"
                        class="knowledge-base-page__document-skeleton-line"
                        :class="{
                          'knowledge-base-page__document-skeleton-line--short':
                            line === 3 || line === 6
                        }"
                      />
                    </div>
                  </template>
                </Suspense>
              </template>
            </div>
          </article>

          <div
            v-else
            class="knowledge-base-page__empty"
            data-testid="KnowledgeBasePage-Empty"
            role="status"
          >
            <YIcon
              aria-hidden="true"
              class="knowledge-base-page__empty-icon"
              height="24"
              name="fileText"
              width="24"
            />
            <p v-if="hasDocuments" class="knowledge-base-page__empty-text">
              <span>Выберите любой документ из меню слева</span>
            </p>
            <p v-else class="knowledge-base-page__empty-text">
              <span>Здесь пока пусто.</span>
              <span>Нажмите «+» и создайте первый</span>
              <span>документ или раздел</span>
            </p>
          </div>
        </section>
      </div>

      <p
        v-else
        class="knowledge-base-page__unavailable"
        data-testid="KnowledgeBasePage-Unavailable"
      >
        Сервис базы знаний временно недоступен.
      </p>
    </template>
  </BasePage>

  <KnowledgeBaseAccessSettings
    :document-id="state.accessSettingsDocumentId"
    :load-users="loadAccessUsers"
    :open="state.isAccessSettingsOpened"
    :title="state.accessSettingsTitle"
    :users-options="accessUsersStore.usersOptions"
    @archive="archiveFromAccessSettings"
    @close="state.isAccessSettingsOpened = false"
    @saved="refreshNavigationFromRealtime"
  />

  <ModalConfirm
    v-if="state.isArchiveConfirmOpened"
    data-testid="KnowledgeBasePage-ArchiveConfirm"
    :open="state.isArchiveConfirmOpened"
    @unmount-close="closeArchiveConfirmation"
    @unmount-confirm="confirmSelectedDocumentArchive"
  >
    <template #title>Архив</template>

    Вы уверены, что хотите перенести «{{ state.archiveDocumentTitle }}» в архив?
  </ModalConfirm>
</template>

<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  shallowRef,
  watch
} from 'vue';
import type { HocuspocusProvider } from '@hocuspocus/provider';
import { useRoute, useRouter } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import type { ITiptapCollaborationOptions } from '@/components/TiptapEditor/interface/tiptap-editor.interface';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import KnowledgeBaseAccessSettings from './KnowledgeBaseAccessSettings.vue';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import { useTour } from '@/extensions/use-tour';
import { showMessage } from '@/utils';
import knowledgeBaseApi from '@/utils/api/knowledge-base-api';
import type {
  IKnowledgeBaseDocument,
  KnowledgeBaseExportFormat
} from '@/utils/api/interface/knowledge-base-api.interface';
import { copyToClipboard } from '@/utils/copy-to-clipboard';
import {
  createKnowledgeBaseCollaboration,
  useKnowledgeBaseRealtime
} from './composables/useKnowledgeBaseRealtime';
import type { KnowledgeBaseNavigationItem } from './interface/knowledge-base-navigation.interface';
import type {
  IKnowledgeBaseContentUpdatedEvent,
  IKnowledgeBaseFavoriteChangedEvent
} from './interface/knowledge-base-realtime.interface';
import { knowledgeBaseTour } from './knowledge-base.tour';

const AUTOSAVE_DELAY_MS = 600;
const accessUsersStore = useTaskBoardProjectsStore();
const SERVICE_RETRY_DELAY_MS = 2000;
const NAVIGATION_PAGE_SIZE = 40;
const NAVIGATION_LOAD_THRESHOLD_PX = 120;
const ROOT_DROP_TARGET_ID = 'root';
let navigationItemSequence = 0;
let documentLoadRequestSequence = 0;
let serviceRetryTimer: ReturnType<typeof setTimeout> | null = null;
let realtimeNavigationRefreshTimer: ReturnType<typeof setTimeout> | null = null;
let realtimeNavigationRefreshSequence = 0;
let collaborationConnectionSequence = 0;
let collaborationProvider: HocuspocusProvider | null = null;
let activeCollaborationDocumentId: number | null = null;
let realtimeHandlersRegistered = false;
const autosaveTimers = new Map<string, ReturnType<typeof setTimeout>>();
const savingItemIds = new Set<string>();
const pendingSaveItemIds = new Set<string>();
const collaborationOptions = shallowRef<ITiptapCollaborationOptions | null>(
  null
);

/** Загружает тяжёлый редактор только после выбора документа в базе знаний. */
function loadTiptapEditorComponent(): Promise<
  typeof import('@/components/TiptapEditor/TiptapEditor.vue')
> {
  // Динамический импорт не добавляет редактор в первоначальную загрузку пустой страницы.
  return import('@/components/TiptapEditor/TiptapEditor.vue');
}

const TiptapEditor = defineAsyncComponent(loadTiptapEditorComponent);

const state = reactive({
  loading: true,
  available: false,
  isNavigationCollapsed: false,
  isCreateMenuOpened: false,
  isDocumentMenuOpened: false,
  isAccessSettingsOpened: false,
  accessSettingsDocumentId: null as number | null,
  accessSettingsTitle: '',
  isArchiveConfirmOpened: false,
  isDocumentOpened: false,
  isDocumentLoading: false,
  isDocumentContentUploading: false,
  isFavoritesExpanded: true,
  isNavigationMovePending: false,
  isNavigationPaginating: false,
  renderedNavigationLimit: NAVIGATION_PAGE_SIZE,
  search: '',
  selectedItemId: '',
  navigationMenuItemId: '',
  editingSectionMenuKey: '',
  editingSectionOriginalTitle: '',
  draggedItemId: '',
  dropTargetItemId: '',
  navigationItems: [] as KnowledgeBaseNavigationItem[],
  collapsedItemIds: new Set<string>(),
  archiveDocumentItemId: '',
  archiveDocumentTitle: '',
  documentTitle: '',
  documentDescription: '',
  documentUpdatedAt: ''
});

const hasDocuments = computed(doesNavigationContainDocuments);
const favoriteNavigationItems = computed(getFavoriteNavigationItems);
const visibleNavigationItems = computed(getVisibleNavigationItems);
const renderedNavigationItems = computed(getRenderedNavigationItems);
const hasMoreNavigationItems = computed(doesNavigationHaveMoreItems);
const selectedDocument = computed(getSelectedDocument);
const collaborationEditorKey = computed(
  () =>
    `${selectedDocument.value?.id || 'empty'}:${
      activeCollaborationDocumentId || 'rest'
    }`
);
const route = useRoute();
const router = useRouter();
const { startThisTour } = useTour('knowledge-base-tour', knowledgeBaseTour);
const knowledgeBaseRealtime = useKnowledgeBaseRealtime();

/** Определяет, есть ли в левом меню хотя бы один документ для выбора. */
function doesNavigationContainDocuments(): boolean {
  // Раздел без документов не меняет стартовую подсказку о создании первого документа или раздела.
  return state.navigationItems.some(item => item.type === 'document');
}

/** Нормализует строку поиска для независимого от регистра сравнения названий. */
function normalizeNavigationSearch(value: string): string {
  // Повторяющиеся пробелы не должны менять результат поиска по одному названию.
  return value.toLocaleLowerCase('ru-RU').replace(/\s+/g, ' ').trim();
}

/** Получает тот же справочник пользователей, что использует редактор проекта. */
async function loadAccessUsers(): Promise<boolean> {
  const result = await accessUsersStore.loadUsers();

  return result.ok;
}

/** Открывает настройки только после сохранения элемента и последних изменений. */
async function openAccessSettings(
  item: KnowledgeBaseNavigationItem | null
): Promise<void> {
  closeActionMenus();
  if (!item) return;

  // Новый элемент сначала получает постоянный серверный идентификатор.
  const persisted = await getPersistedActionItem(item);
  if (!persisted?.serverId) return;

  state.accessSettingsDocumentId = persisted.serverId;
  state.accessSettingsTitle = persisted.title;
  state.isAccessSettingsOpened = true;
}

/** Использует существующее подтверждение архивации выбранного в настройках элемента. */
async function archiveFromAccessSettings(): Promise<void> {
  const item = state.navigationItems.find(
    item => item.serverId === state.accessSettingsDocumentId
  );
  if (item) await openNavigationItemArchiveConfirmation(item);
}

/** Возвращает избранные элементы, подходящие под текущий поиск. */
function getMatchingFavoriteNavigationItems(): KnowledgeBaseNavigationItem[] {
  const search = normalizeNavigationSearch(state.search);
  // Используем объекты основного дерева, чтобы статус менялся в обоих представлениях одновременно.
  return state.navigationItems.filter(
    item =>
      item.isFavorite &&
      (!search || normalizeNavigationSearch(item.title).includes(search))
  );
}

/** Возвращает отрисованную порцию избранных документов и разделов. */
function getFavoriteNavigationItems(): KnowledgeBaseNavigationItem[] {
  // Избранное использует тот же лимит, чтобы большое число отметок не возвращало полный DOM сразу.
  return getMatchingFavoriteNavigationItems().slice(
    0,
    state.renderedNavigationLimit
  );
}

/** Возвращает совпадения поиска вместе с цепочками их родительских элементов. */
function getSearchFilteredNavigationItems(): KnowledgeBaseNavigationItem[] {
  const search = normalizeNavigationSearch(state.search);
  if (!search) return state.navigationItems;

  // Карта по серверному ID позволяет подняться от совпадения до корня дерева без повторного полного поиска.
  const itemsByServerId = new Map(
    state.navigationItems
      .filter(item => item.serverId !== null)
      .map(item => [item.serverId as number, item])
  );
  const visibleItemIds = new Set<string>();

  state.navigationItems.forEach(item => {
    if (!normalizeNavigationSearch(item.title).includes(search)) return;

    visibleItemIds.add(item.id);
    let parentId = item.parentId;
    while (parentId !== null) {
      const parent = itemsByServerId.get(parentId);
      if (!parent) break;
      visibleItemIds.add(parent.id);
      parentId = parent.parentId;
    }
  });

  // Исходный порядок обхода сохраняет корректную вложенность найденных веток.
  return state.navigationItems.filter(item => visibleItemIds.has(item.id));
}

/** Возвращает дерево без потомков разделов, которые пользователь свернул. */
function getVisibleNavigationItems(): KnowledgeBaseNavigationItem[] {
  const searchFilteredItems = getSearchFilteredNavigationItems();
  if (state.isNavigationCollapsed || normalizeNavigationSearch(state.search)) {
    // Во время поиска совпадение показывается даже внутри ранее свёрнутой ветки.
    return searchFilteredItems;
  }

  // Плоское дерево хранится в порядке обхода, поэтому глубина определяет границу скрываемого поддерева.
  const visibleItems: KnowledgeBaseNavigationItem[] = [];
  let collapsedDepth: number | null = null;

  searchFilteredItems.forEach(item => {
    if (collapsedDepth !== null && item.depth > collapsedDepth) return;
    if (collapsedDepth !== null && item.depth <= collapsedDepth) {
      collapsedDepth = null;
    }

    visibleItems.push(item);
    if (state.collapsedItemIds.has(item.id)) {
      collapsedDepth = item.depth;
    }
  });

  return visibleItems;
}

/** Ограничивает число одновременно созданных DOM-строк текущей порцией навигации. */
function getRenderedNavigationItems(): KnowledgeBaseNavigationItem[] {
  // Полный индекс остаётся в памяти для поиска и операций с деревом, но браузер рисует его частями.
  return visibleNavigationItems.value.slice(0, state.renderedNavigationLimit);
}

/** Проверяет, есть ли следующая порция видимых строк навигации. */
function doesNavigationHaveMoreItems(): boolean {
  // Сравнение выполняется после поиска и сворачивания веток, поэтому лишний skeleton не появляется.
  return (
    renderedNavigationItems.value.length <
      visibleNavigationItems.value.length ||
    favoriteNavigationItems.value.length <
      getMatchingFavoriteNavigationItems().length
  );
}

/** Добавляет следующую порцию строк после достижения конца прокрутки. */
function loadNextNavigationPage(): void {
  if (!hasMoreNavigationItems.value || state.isNavigationPaginating) return;
  state.isNavigationPaginating = true;

  // Следующий кадр успевает показать стандартный skeleton перед созданием новой группы DOM-узлов.
  window.requestAnimationFrame(() => {
    state.renderedNavigationLimit += NAVIGATION_PAGE_SIZE;
    state.isNavigationPaginating = false;
  });
}

/** Автоматически догружает строки при приближении к нижней границе левого меню. */
function handleNavigationScroll(event: Event): void {
  const container = event.currentTarget;
  if (!(container instanceof HTMLElement)) return;

  // Небольшой порог запускает следующую порцию до того, как пользователь увидит пустой край.
  const distanceToBottom =
    container.scrollHeight - container.scrollTop - container.clientHeight;
  if (distanceToBottom <= NAVIGATION_LOAD_THRESHOLD_PX) {
    loadNextNavigationPage();
  }
}

/** Возвращает порционную отрисовку к первой странице после изменения поиска. */
function resetNavigationPagination(): void {
  // Новый результат поиска не наследует большой лимит от предыдущего длинного списка.
  state.renderedNavigationLimit = NAVIGATION_PAGE_SIZE;
  state.isNavigationPaginating = false;
}

/** Гарантирует отображение строки документа, открытого по прямой ссылке. */
function ensureNavigationItemRendered(item: KnowledgeBaseNavigationItem): void {
  const itemIndex = visibleNavigationItems.value.findIndex(
    candidate => candidate.id === item.id
  );
  if (itemIndex < state.renderedNavigationLimit) return;

  // Лимит округляется до полной страницы, чтобы последующая прокрутка продолжала работать порциями.
  state.renderedNavigationLimit =
    Math.ceil((itemIndex + 1) / NAVIGATION_PAGE_SIZE) * NAVIGATION_PAGE_SIZE;
}

/** Проверяет, есть ли у документа или раздела вложенные элементы. */
function hasNavigationChildren(item: KnowledgeBaseNavigationItem): boolean {
  // В плоском представлении первый потомок всегда расположен сразу после родителя и имеет большую глубину.
  const itemIndex = state.navigationItems.findIndex(
    candidate => candidate.id === item.id
  );
  const nextItem = state.navigationItems[itemIndex + 1];

  return itemIndex !== -1 && Boolean(nextItem && nextItem.depth > item.depth);
}

/** Проверяет визуальное состояние стрелки документа или раздела с потомками. */
function isNavigationItemExpanded(item: KnowledgeBaseNavigationItem): boolean {
  // По умолчанию каждый родитель раскрыт, пока пользователь явно его не свернул.
  return !state.collapsedItemIds.has(item.id);
}

/** Скрывает или показывает всё вложенное содержимое выбранного документа или раздела. */
function toggleNavigationItemExpansion(
  item: KnowledgeBaseNavigationItem
): void {
  // Set хранит только свёрнутых родителей и не меняет структуру данных, полученную от сервиса.
  if (state.collapsedItemIds.has(item.id)) {
    state.collapsedItemIds.delete(item.id);
  } else {
    state.collapsedItemIds.add(item.id);
  }
}

/** Возвращает выбранный документ, с которым работают кнопки верхней строки. */
function getSelectedDocument(): KnowledgeBaseNavigationItem | null {
  // Разделы не имеют холста документа, поэтому действия для них здесь не показываются.
  return (
    state.navigationItems.find(
      item => item.id === state.selectedItemId && item.type === 'document'
    ) || null
  );
}

/** Переключает ширину панели документов и сохраняет рабочую область доступной. */
function toggleNavigation(): void {
  // Меняем только локальное состояние новой страницы, не затрагивая главное меню ERP.
  state.isNavigationCollapsed = !state.isNavigationCollapsed;
}

/** Синхронизирует состояние выпадающего меню с YSelectList. */
function handleCreateMenuChange(isOpened: boolean): void {
  // Компонент сообщает также о закрытии по клику за пределами меню.
  state.isCreateMenuOpened = isOpened;
}

/** Синхронизирует состояние меню дополнительных действий с YSelectList. */
function handleDocumentMenuChange(isOpened: boolean): void {
  // Закрытие по клику вне списка должно сразу отражаться в состоянии страницы.
  state.isDocumentMenuOpened = isOpened;
  if (isOpened) state.navigationMenuItemId = '';
}

/** Формирует уникальный ключ меню для строки в дереве или «Избранном». */
function getNavigationMenuKey(
  item: KnowledgeBaseNavigationItem,
  isFavoriteRepresentation: boolean
): string {
  // Один элемент может отображаться дважды, поэтому к его ID добавляется источник строки.
  const representation = isFavoriteRepresentation ? 'favorite' : 'tree';
  return `${representation}-${item.id}`;
}

/** Проверяет, редактируется ли раздел именно в указанной строке. */
function isSectionEditing(
  item: KnowledgeBaseNavigationItem,
  isFavoriteRepresentation: boolean
): boolean {
  // Разные представления одного избранного раздела не должны одновременно показывать два поля ввода.
  return (
    state.editingSectionMenuKey ===
    getNavigationMenuKey(item, isFavoriteRepresentation)
  );
}

/** Включает встроенное редактирование названия раздела. */
async function startSectionEditing(
  item: KnowledgeBaseNavigationItem,
  isFavoriteRepresentation: boolean
): Promise<void> {
  // Команда предназначена только для раздела и сразу закрывает выпадающий список действий.
  if (item.type !== 'section') return;
  const editKey = getNavigationMenuKey(item, isFavoriteRepresentation);
  closeActionMenus();
  state.editingSectionOriginalTitle = item.title;
  state.editingSectionMenuKey = editKey;

  await nextTick();
  // После появления поля переводим в него фокус и выделяем текущее название для быстрой замены.
  const titleInput = document.querySelector<HTMLInputElement>(
    `[data-section-edit-key="${editKey}"]`
  );
  titleInput?.focus();
  titleInput?.select();
}

/** Сохраняет изменённое название раздела после Enter или потери фокуса. */
function finishSectionEditing(
  item: KnowledgeBaseNavigationItem,
  isFavoriteRepresentation: boolean
): void {
  // Повторный blur после Escape не должен запускать сохранение отменённого значения.
  if (!isSectionEditing(item, isFavoriteRepresentation)) return;

  const originalTitle = state.editingSectionOriginalTitle;
  const nextTitle = item.title.trim();
  state.editingSectionMenuKey = '';
  state.editingSectionOriginalTitle = '';

  if (!nextTitle) {
    // Пустое название откатывается, поскольку сервер не принимает раздел без имени.
    item.title = originalTitle;
    showMessage('', 'Название раздела не может быть пустым', 'w');
    return;
  }

  item.title = nextTitle;
  if (nextTitle !== originalTitle) {
    // Немедленная очередь сохранения фиксирует переименование без дополнительного действия пользователя.
    scheduleNavigationItemSave(item, 0);
  }
}

/** Отменяет редактирование раздела и возвращает исходное название. */
function cancelSectionEditing(
  item: KnowledgeBaseNavigationItem,
  isFavoriteRepresentation: boolean
): void {
  // Escape изменяет только локальное поле и не отправляет запрос на сервер.
  if (!isSectionEditing(item, isFavoriteRepresentation)) return;
  item.title = state.editingSectionOriginalTitle;
  state.editingSectionMenuKey = '';
  state.editingSectionOriginalTitle = '';
}

/** Синхронизирует открытое меню действий с конкретной строкой дерева. */
function handleNavigationMenuChange(
  item: KnowledgeBaseNavigationItem,
  isOpened: boolean,
  isFavoriteRepresentation: boolean
): void {
  // В каждый момент открыт только один список, даже если элемент одновременно показан в «Избранном» и дереве.
  const menuKey = getNavigationMenuKey(item, isFavoriteRepresentation);
  if (isOpened) {
    state.isDocumentMenuOpened = false;
    state.navigationMenuItemId = menuKey;
  } else if (state.navigationMenuItemId === menuKey) {
    state.navigationMenuItemId = '';
  }
}

/** Закрывает оба варианта списка дополнительных действий. */
function closeActionMenus(): void {
  // Общая функция не позволяет меню строки и верхнему меню оставаться открытыми после выполнения команды.
  state.isDocumentMenuOpened = false;
  state.navigationMenuItemId = '';
}

/** Вставляет новый элемент первым на корневом уровне или внутри выбранного родителя. */
function insertNavigationItemAtBranchStart(
  item: KnowledgeBaseNavigationItem,
  parent: KnowledgeBaseNavigationItem | null
): void {
  // Корневые документы по-прежнему появляются сразу под блоком «Избранное».
  if (!parent) {
    state.navigationItems.unshift(item);
    return;
  }

  // Первый ребёнок размещается непосредственно после родителя в плоском представлении дерева.
  const parentIndex = state.navigationItems.findIndex(
    candidate => candidate.id === parent.id
  );
  if (parentIndex === -1) return;

  state.navigationItems.splice(parentIndex + 1, 0, item);
  state.collapsedItemIds.delete(parent.id);
}

/** Открывает новый пустой документ на корневом уровне или внутри родителя. */
function createDocumentDraft(parent: KnowledgeBaseNavigationItem | null): void {
  // Новый черновик сразу добавляется первым в выбранную ветку и становится активным.
  disconnectDocumentCollaboration();
  navigationItemSequence += 1;
  const updatedAt = formatDateTime(new Date());
  const documentItem: KnowledgeBaseNavigationItem = {
    id: `local-document-${navigationItemSequence}`,
    serverId: null,
    parentId: parent?.serverId ?? null,
    depth: parent ? parent.depth + 1 : 0,
    type: 'document',
    title: '',
    description: '',
    updatedAt,
    isFavorite: false,
    isContentLoaded: true
  };

  insertNavigationItemAtBranchStart(documentItem, parent);
  state.selectedItemId = documentItem.id;
  state.documentTitle = '';
  state.documentDescription = '';
  state.documentUpdatedAt = updatedAt;
  state.isDocumentOpened = true;
  state.isCreateMenuOpened = false;
  closeActionMenus();
  void replaceDocumentRoute(null);
}

/** Открывает новый пустой документ на корневом уровне из верхнего меню. */
function createDocument(): void {
  // Верхняя кнопка не задаёт родителя, поэтому документ создаётся в начале общего дерева.
  createDocumentDraft(null);
}

/** Создаёт новый документ первым дочерним элементом выбранного пункта. */
async function createChildDocument(
  parent: KnowledgeBaseNavigationItem
): Promise<void> {
  // Родитель должен получить постоянный ID до создания дочернего черновика.
  const persistedParent = await getPersistedNavigationItem(
    parent,
    'Сначала укажите название родительского документа',
    'Не удалось сохранить родительский элемент. Повторите действие'
  );
  if (!persistedParent) return;

  createDocumentDraft(persistedParent);
}

/** Создаёт новый раздел первым элементом под строкой «Избранное». */
function createSection(): void {
  // Раздел не открывает редактор документа, но сразу становится выбранным в дереве.
  disconnectDocumentCollaboration();
  navigationItemSequence += 1;
  const sectionItem: KnowledgeBaseNavigationItem = {
    id: `local-section-${navigationItemSequence}`,
    serverId: null,
    parentId: null,
    depth: 0,
    type: 'section',
    title: 'Новый раздел',
    description: '',
    updatedAt: '',
    isFavorite: false,
    isContentLoaded: true
  };

  insertNavigationItemAtBranchStart(sectionItem, null);
  state.selectedItemId = sectionItem.id;
  state.isDocumentOpened = false;
  state.isCreateMenuOpened = false;
  closeActionMenus();
  void replaceDocumentRoute(null);
  scheduleNavigationItemSave(sectionItem, 0);
}

/** Отключает предыдущую Yjs-комнату и прекращает её фоновые reconnect-попытки. */
function disconnectDocumentCollaboration(): void {
  // Последующий async-ответ старого подключения больше не сможет заменить текущий документ.
  collaborationConnectionSequence += 1;
  collaborationProvider?.destroy();
  collaborationProvider = null;
  collaborationOptions.value = null;
  activeCollaborationDocumentId = null;
}

/** Подключает сохранённый документ и оставляет REST fallback при ошибке WebSocket. */
async function connectDocumentCollaboration(
  item: KnowledgeBaseNavigationItem
): Promise<boolean> {
  // Черновик сначала сохраняется обычным API и получает стабильный серверный ID.
  if (item.serverId === null || item.type !== 'document') return false;

  disconnectDocumentCollaboration();
  const requestSequence = collaborationConnectionSequence;
  const documentId = item.serverId;
  state.isDocumentLoading = true;

  try {
    // Provider загружает Yjs до монтажа Tiptap, поэтому пустой редактор не перезапишет серверный текст.
    const connection = await createKnowledgeBaseCollaboration(documentId);
    const selectionIsCurrent =
      requestSequence === collaborationConnectionSequence &&
      state.selectedItemId === item.id;
    if (!selectionIsCurrent) {
      connection.provider.destroy();
      return false;
    }

    collaborationProvider = connection.provider;
    collaborationOptions.value = connection.options;
    activeCollaborationDocumentId = documentId;
    return true;
  } catch {
    // Старый REST-режим остаётся доступным и продолжает автосохранение без потери введённого текста.
    if (requestSequence === collaborationConnectionSequence) {
      showMessage(
        '',
        'Совместное редактирование временно недоступно. Документ сохраняется в обычном режиме.',
        'w'
      );
    }
    return false;
  } finally {
    if (requestSequence === collaborationConnectionSequence) {
      state.isDocumentLoading = false;
    }
  }
}

/** Проверяет, что содержимое элемента уже обслуживает активная Yjs-сессия. */
function isItemCollaborative(item: KnowledgeBaseNavigationItem): boolean {
  // Заголовок остаётся REST-полем, collaborative-режим относится только к HTML-описанию.
  return (
    item.serverId !== null &&
    item.serverId === activeCollaborationDocumentId &&
    collaborationOptions.value !== null
  );
}

/** Загружает полное HTML-содержимое сохранённого документа по требованию. */
async function loadNavigationDocumentContent(
  item: KnowledgeBaseNavigationItem
): Promise<boolean> {
  if (item.serverId === null || item.isContentLoaded) return true;

  documentLoadRequestSequence += 1;
  const requestSequence = documentLoadRequestSequence;
  state.isDocumentLoading = true;

  try {
    // Индивидуальный запрос переносит только содержимое выбранного документа.
    const response = await knowledgeBaseApi.getDocument(item.serverId);
    const selectionIsCurrent =
      requestSequence === documentLoadRequestSequence &&
      state.selectedItemId === item.id;
    if (!selectionIsCurrent) return false;

    if (!response.ok || !response.data) {
      throw new Error('Не удалось загрузить документ');
    }

    // Сервер может вернуть более свежие название, дату и признак избранного вместе с HTML.
    item.title = response.data.title;
    item.description = response.data.content || '';
    item.updatedAt = formatDateTime(new Date(response.data.updatedAt));
    item.isFavorite = response.data.isFavorite ?? item.isFavorite;
    item.isContentLoaded = true;
    return true;
  } catch {
    if (requestSequence === documentLoadRequestSequence) {
      showMessage('', 'Не удалось загрузить содержимое документа', 'e');
    }
    return false;
  } finally {
    if (requestSequence === documentLoadRequestSequence) {
      state.isDocumentLoading = false;
    }
  }
}

/** Выбирает документ или раздел в левом дереве. */
async function selectNavigationItem(
  item: KnowledgeBaseNavigationItem,
  synchronizeRoute = true
): Promise<void> {
  // Для раздела сохраняем выделение, но не показываем редактор документа.
  disconnectDocumentCollaboration();
  documentLoadRequestSequence += 1;
  state.selectedItemId = item.id;
  state.isDocumentOpened = item.type === 'document';
  state.isDocumentLoading = false;
  closeActionMenus();

  if (synchronizeRoute) {
    // Адрес меняется сразу после выбора, не ожидая сетевой загрузки содержимого.
    void replaceDocumentRoute(item.serverId);
  }

  if (item.type === 'document') {
    // Редактор и содержимое документа загружаются параллельно после пользовательского выбора.
    void loadTiptapEditorComponent();
    // Заголовок и дата доступны из лёгкого индекса до завершения запроса содержимого.
    state.documentTitle = item.title;
    state.documentDescription = item.isContentLoaded ? item.description : '';
    state.documentUpdatedAt = item.updatedAt;

    const contentLoaded = await loadNavigationDocumentContent(item);
    if (!contentLoaded || state.selectedItemId !== item.id) {
      if (state.selectedItemId === item.id) state.isDocumentOpened = false;
      return;
    }

    // После запроса синхронизируем холст с актуальными серверными данными.
    state.documentTitle = item.title;
    state.documentDescription = item.description;
    state.documentUpdatedAt = item.updatedAt;
    await connectDocumentCollaboration(item);
  }
}

/** Возвращает границы поддерева элемента в плоском списке навигации. */
function getNavigationBranchRange(
  rootItem: KnowledgeBaseNavigationItem
): [number, number] {
  // Поддерево заканчивается перед следующим элементом той же или меньшей глубины.
  const startIndex = state.navigationItems.findIndex(
    item => item.id === rootItem.id
  );
  if (startIndex === -1) return [-1, -1];

  let endIndex = startIndex + 1;
  while (
    endIndex < state.navigationItems.length &&
    state.navigationItems[endIndex].depth > rootItem.depth
  ) {
    endIndex += 1;
  }

  return [startIndex, endIndex];
}

/** Проверяет, можно ли вложить перетаскиваемую ветку в указанный элемент. */
function canDropNavigationItem(
  sourceItem: KnowledgeBaseNavigationItem,
  targetItem: KnowledgeBaseNavigationItem
): boolean {
  // Нельзя создавать цикл, перенося узел внутрь самого себя или своего потомка.
  if (sourceItem.id === targetItem.id || !targetItem.title.trim()) return false;

  const [sourceStartIndex, sourceEndIndex] =
    getNavigationBranchRange(sourceItem);
  const targetIndex = state.navigationItems.findIndex(
    item => item.id === targetItem.id
  );
  if (sourceStartIndex === -1 || targetIndex === -1) return false;

  return targetIndex < sourceStartIndex || targetIndex >= sourceEndIndex;
}

/** Начинает перенос документа или раздела в левом дереве. */
function handleNavigationItemDragStart(
  item: KnowledgeBaseNavigationItem,
  event: DragEvent
): void {
  // Пустой черновик нельзя сохранить на сервере, поэтому перенос для него не начинается.
  if (!item.title.trim() || state.isNavigationMovePending) {
    event.preventDefault();
    return;
  }

  state.draggedItemId = item.id;
  state.dropTargetItemId = '';
  if (event.dataTransfer) {
    // Стандартный payload сохраняет нативное перетаскивание рабочим во всех Chromium-браузерах.
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', item.id);
  }
}

/** Подсвечивает только допустимую цель вложения. */
function handleNavigationItemDragOver(
  targetItem: KnowledgeBaseNavigationItem,
  event: DragEvent
): void {
  // Источник берётся из состояния страницы, а не из внешнего содержимого буфера браузера.
  const sourceItem = state.navigationItems.find(
    item => item.id === state.draggedItemId
  );
  if (!sourceItem || !canDropNavigationItem(sourceItem, targetItem)) {
    if (state.dropTargetItemId === targetItem.id) {
      state.dropTargetItemId = '';
    }
    return;
  }

  state.dropTargetItemId = targetItem.id;
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
}

/** Убирает подсветку цели после выхода курсора за её строку. */
function handleNavigationItemDragLeave(
  targetItem: KnowledgeBaseNavigationItem,
  event: DragEvent
): void {
  // Переход между дочерними иконками одной строки не считается выходом из цели.
  const rowElement = event.currentTarget;
  if (
    rowElement instanceof HTMLElement &&
    event.relatedTarget instanceof Node &&
    rowElement.contains(event.relatedTarget)
  ) {
    return;
  }

  if (state.dropTargetItemId === targetItem.id) {
    state.dropTargetItemId = '';
  }
}

/** Очищает временные признаки нативного перетаскивания. */
function resetNavigationDragState(): void {
  // Следующий жест должен начинаться без источника и подсветки предыдущего переноса.
  state.draggedItemId = '';
  state.dropTargetItemId = '';
}

/** Перемещает локальное поддерево первым дочерним элементом цели или в корень. */
function moveNavigationBranch(
  sourceItem: KnowledgeBaseNavigationItem,
  targetItem: KnowledgeBaseNavigationItem | null
): void {
  // Вырезаем всю ветку целиком, чтобы глубокие потомки сохранили порядок и связи между собой.
  const [sourceStartIndex, sourceEndIndex] =
    getNavigationBranchRange(sourceItem);
  if (sourceStartIndex === -1) return;

  const branch = state.navigationItems.splice(
    sourceStartIndex,
    sourceEndIndex - sourceStartIndex
  );
  const targetIndex = targetItem
    ? state.navigationItems.findIndex(item => item.id === targetItem.id)
    : -1;
  if (targetItem && targetIndex === -1) return;

  const targetDepth = targetItem ? targetItem.depth + 1 : 0;
  const depthDifference = targetDepth - sourceItem.depth;
  branch.forEach(item => {
    // Всем потомкам достаточно одинакового смещения, чтобы их внутренняя структура не изменилась.
    item.depth += depthDifference;
  });
  sourceItem.parentId = targetItem?.serverId ?? null;

  if (targetItem) {
    // При вложении ветка занимает первую позицию непосредственно после родителя.
    state.navigationItems.splice(targetIndex + 1, 0, ...branch);
    state.collapsedItemIds.delete(targetItem.id);
  } else {
    // Корневая зона всегда означает первую позицию общего дерева.
    state.navigationItems.unshift(...branch);
  }
}

/** Сохраняет перенос ветки внутрь цели или на корневой уровень. */
async function persistNavigationMove(
  sourceItem: KnowledgeBaseNavigationItem,
  targetItem: KnowledgeBaseNavigationItem | null
): Promise<void> {
  // На время серверной операции блокируем следующий жест, чтобы порядок запросов не пересекался.
  state.isNavigationMovePending = true;
  try {
    // Перемещаемый элемент должен иметь постоянный ID даже при быстром жесте после ввода заголовка.
    const persistedSource = await getPersistedNavigationItem(
      sourceItem,
      'Сначала укажите название перемещаемого документа',
      'Не удалось сохранить перемещаемый элемент. Повторите действие'
    );
    if (!persistedSource?.serverId) return;

    const persistedTarget = targetItem
      ? await getPersistedNavigationItem(
          targetItem,
          'Сначала укажите название родительского документа',
          'Не удалось сохранить родительский элемент. Повторите действие'
        )
      : null;
    if (targetItem && !persistedTarget?.serverId) return;

    const response = await knowledgeBaseApi.moveDocument(
      persistedSource.serverId,
      {
        parentId: persistedTarget?.serverId ?? null,
        position: 0
      }
    );
    if (!response.ok || !response.data) throw new Error();

    // Локальное дерево меняется только после подтверждения сервера, поэтому откат при ошибке не требуется.
    moveNavigationBranch(persistedSource, persistedTarget);
    persistedSource.updatedAt = formatDateTime(
      new Date(response.data.updatedAt)
    );
    if (state.selectedItemId === persistedSource.id) {
      state.documentUpdatedAt = persistedSource.updatedAt;
    }
  } catch {
    // При ошибке исходное положение остаётся без изменений и доступно для повторной попытки.
    showMessage('', 'Не удалось переместить документ или раздел', 'e');
  } finally {
    // После ответа сервера разрешаем следующий независимый жест перетаскивания.
    state.isNavigationMovePending = false;
  }
}

/** Сохраняет перенос ветки внутрь документа или раздела. */
async function handleNavigationItemDrop(
  targetItem: KnowledgeBaseNavigationItem
): Promise<void> {
  // Снимаем нативную подсветку до сетевого запроса, чтобы интерфейс не выглядел зависшим.
  const sourceItem = state.navigationItems.find(
    item => item.id === state.draggedItemId
  );
  resetNavigationDragState();
  if (!sourceItem || !canDropNavigationItem(sourceItem, targetItem)) return;

  await persistNavigationMove(sourceItem, targetItem);
}

/** Активирует линию переноса на первый уровень дерева. */
function handleNavigationRootDragOver(event: DragEvent): void {
  // Корень принимает любой существующий непустой элемент независимо от его текущей глубины.
  const sourceItem = state.navigationItems.find(
    item => item.id === state.draggedItemId
  );
  if (!sourceItem?.title.trim()) return;

  state.dropTargetItemId = ROOT_DROP_TARGET_ID;
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
}

/** Убирает корневую линию после выхода курсора из зоны сброса. */
function handleNavigationRootDragLeave(event: DragEvent): void {
  // Переход между строками и фоном того же списка сохраняет доступность корневой цели.
  const documentsElement = event.currentTarget;
  if (
    documentsElement instanceof HTMLElement &&
    event.relatedTarget instanceof Node &&
    documentsElement.contains(event.relatedTarget)
  ) {
    return;
  }

  // Сбрасываем только корневой маркер, не затрагивая новую цель среди строк дерева.
  if (state.dropTargetItemId === ROOT_DROP_TARGET_ID) {
    state.dropTargetItemId = '';
  }
}

/** Переносит выбранную ветку первой на корневой уровень. */
async function handleNavigationRootDrop(): Promise<void> {
  // Источник сохраняем до очистки временного состояния нативного жеста.
  const sourceItem = state.navigationItems.find(
    item => item.id === state.draggedItemId
  );
  resetNavigationDragState();
  if (!sourceItem) return;

  await persistNavigationMove(sourceItem, null);
}

/** Возвращает необработанное значение идентификатора из текущего адреса. */
function getRouteDocumentParameter(): unknown {
  // Отдельная функция позволяет наблюдать только за параметром документа, а не за всем объектом маршрута.
  return route.params.id;
}

/** Преобразует параметр адреса в корректный серверный идентификатор документа. */
function getRouteDocumentId(): number | null {
  // Vue Router допускает массив значений, поэтому для необязательного сегмента берём только первый элемент.
  const routeParameter = route.params.id;
  const rawId = Array.isArray(routeParameter)
    ? routeParameter[0]
    : routeParameter;
  const documentId = Number(rawId);

  return Number.isInteger(documentId) && documentId > 0 ? documentId : null;
}

/** Обновляет адрес страницы без добавления лишней записи в историю браузера. */
async function replaceDocumentRoute(documentId: number | null): Promise<void> {
  // Пустой параметр соответствует общей странице базы знаний без открытого сохранённого документа.
  const nextRouteId = documentId === null ? '' : String(documentId);
  const currentRouteId = Array.isArray(route.params.id)
    ? route.params.id[0] || ''
    : route.params.id || '';
  if (currentRouteId === nextRouteId) return;

  await router.replace({
    name: 'knowledge-base',
    params: { id: nextRouteId }
  });
}

/** Выбирает сохранённый документ или раздел, указанный в адресной строке. */
async function openDocumentFromRoute(): Promise<void> {
  // До окончания загрузки дерева нужного элемента ещё может не быть в локальном состоянии.
  const documentId = getRouteDocumentId();
  if (documentId === null) return;

  const routeItem = state.navigationItems.find(
    item => item.serverId === documentId
  );
  if (!routeItem) return;

  ensureNavigationItemRendered(routeItem);
  if (state.selectedItemId === routeItem.id) return;
  // Открытие из адреса не запускает обратную замену того же маршрута.
  await selectNavigationItem(routeItem, false);
}

/** Дожидается уже начатого автосохранения перед действием с документом. */
async function waitForActiveSave(itemId: string): Promise<void> {
  // Короткая проверка защищает первый клик от гонки с созданием записи и ограничена временем ожидания.
  const waitStartedAt = Date.now();
  while (savingItemIds.has(itemId) && Date.now() - waitStartedAt < 5000) {
    await new Promise<void>(resolve => window.setTimeout(resolve, 50));
  }
}

/** Гарантирует, что любой элемент дерева сохранён и имеет постоянный ID. */
async function getPersistedNavigationItem(
  item: KnowledgeBaseNavigationItem,
  missingTitleMessage: string,
  saveFailureMessage: string
): Promise<KnowledgeBaseNavigationItem | null> {
  // Пустой документ сервер создать не может, поэтому сначала объясняем пользователю необходимое действие.
  if (!item.title.trim()) {
    showMessage('', missingTitleMessage, 'w');
    return null;
  }

  if (item.serverId !== null && !item.isContentLoaded) {
    // Неоткрытый документ уже сохранён, а отправка пустого локального content могла бы стереть его HTML.
    return item;
  }

  const activeTimer = autosaveTimers.get(item.id);
  if (activeTimer) {
    // Явное действие пользователя не должно ждать оставшуюся задержку автосохранения.
    clearTimeout(activeTimer);
    autosaveTimers.delete(item.id);
  }

  await waitForActiveSave(item.id);
  const pendingTimer = autosaveTimers.get(item.id);
  if (pendingTimer) clearTimeout(pendingTimer);
  autosaveTimers.delete(item.id);

  // Сохраняем как новый черновик, так и последние изменения существующего элемента.
  await saveNavigationItem(item.id);
  await waitForActiveSave(item.id);

  if (item.serverId === null) {
    showMessage('', saveFailureMessage, 'e');
    return null;
  }

  return item;
}

/** Гарантирует сохранение элемента перед выполнением команды его меню. */
async function getPersistedActionItem(
  item: KnowledgeBaseNavigationItem
): Promise<KnowledgeBaseNavigationItem | null> {
  // Сообщение учитывает вид элемента, но сохранение документа и раздела использует один серверный контракт.
  const itemName = item.type === 'section' ? 'раздела' : 'документа';
  const itemToSave = item.type === 'section' ? 'раздел' : 'документ';
  return getPersistedNavigationItem(
    item,
    `Сначала укажите название ${itemName}`,
    `Не удалось сохранить ${itemToSave}. Повторите действие`
  );
}

/** Копирует постоянную ссылку на конкретный документ или раздел. */
async function copyNavigationItemLink(
  item: KnowledgeBaseNavigationItem
): Promise<void> {
  // Меню закрывается сразу, а результат операции отображается стандартным уведомлением ERP.
  closeActionMenus();
  const persistedItem = await getPersistedActionItem(item);
  if (!persistedItem?.serverId) return;

  const resolvedRoute = router.resolve({
    name: 'knowledge-base',
    params: { id: String(persistedItem.serverId) }
  });
  const itemUrl = new URL(resolvedRoute.href, window.location.origin);
  await copyToClipboard(
    itemUrl.toString(),
    persistedItem.type === 'section'
      ? 'Ссылка на раздел'
      : 'Ссылка на документ',
    'скопирована'
  );
}

/** Копирует ссылку на документ, открытый в рабочей области. */
async function copySelectedDocumentLink(): Promise<void> {
  // Верхняя кнопка делегирует действие тому же обработчику, что и меню строки.
  if (!selectedDocument.value) return;
  await copyNavigationItemLink(selectedDocument.value);
}

/** Добавляет конкретный элемент в избранное или убирает его оттуда. */
async function toggleNavigationItemFavorite(
  item: KnowledgeBaseNavigationItem
): Promise<void> {
  // Статус меняется на сервере, чтобы звезда сохранялась после перезагрузки страницы.
  closeActionMenus();
  const persistedItem = await getPersistedActionItem(item);
  if (!persistedItem?.serverId) return;

  try {
    const response = await knowledgeBaseApi.toggleFavorite(
      persistedItem.serverId
    );
    if (!response.ok || !response.data) throw new Error();
    persistedItem.isFavorite = response.data.isFavorite;
  } catch {
    // При ошибке оставляем прежнее визуальное состояние, совпадающее с данными сервера.
    showMessage('', 'Не удалось изменить избранное', 'e');
  }
}

/** Переключает избранное для документа, открытого в рабочей области. */
async function toggleSelectedDocumentFavorite(): Promise<void> {
  // Верхняя кнопка использует общий обработчик и сохраняет прежнее визуальное поведение.
  if (!selectedDocument.value) return;
  await toggleNavigationItemFavorite(selectedDocument.value);
}

/** Скачивает конкретный документ в выбранном пользователем формате. */
async function downloadNavigationItem(
  item: KnowledgeBaseNavigationItem,
  format: KnowledgeBaseExportFormat
): Promise<void> {
  // Выгрузка создаётся отдельным сервисом из последней сохранённой версии документа.
  closeActionMenus();
  const persistedItem = await getPersistedActionItem(item);
  if (!persistedItem?.serverId) return;

  const downloadLink = document.createElement('a');
  downloadLink.href = knowledgeBaseApi.getDocumentExportUrl(
    persistedItem.serverId,
    format
  );
  downloadLink.download = '';
  document.body.append(downloadLink);
  downloadLink.click();
  downloadLink.remove();
}

/** Скачивает документ, открытый в рабочей области. */
async function downloadSelectedDocument(
  format: KnowledgeBaseExportFormat
): Promise<void> {
  // Верхнее меню делегирует скачивание общему обработчику элемента.
  if (!selectedDocument.value) return;
  await downloadNavigationItem(selectedDocument.value, format);
}

/** Собирает локальные идентификаторы удаляемого элемента и всего его поддерева. */
function getNavigationBranchItemIds(
  rootItem: KnowledgeBaseNavigationItem
): Set<string> {
  // Родительские связи используют серверные идентификаторы, поэтому обходим дерево до полной стабилизации набора.
  const branchItemIds = new Set<string>([rootItem.id]);
  const branchServerIds = new Set<number>();
  if (rootItem.serverId !== null) branchServerIds.add(rootItem.serverId);

  let hasNewItems = true;
  while (hasNewItems) {
    hasNewItems = false;
    state.navigationItems.forEach(item => {
      if (item.parentId === null || !branchServerIds.has(item.parentId)) return;
      if (branchItemIds.has(item.id)) return;

      branchItemIds.add(item.id);
      if (item.serverId !== null) branchServerIds.add(item.serverId);
      hasNewItems = true;
    });
  }

  return branchItemIds;
}

/** Сохраняет новые именованные элементы внутри раздела перед изменением его структуры. */
async function persistUnsavedSectionDescendants(
  sectionItem: KnowledgeBaseNavigationItem
): Promise<boolean> {
  // Плоский диапазон содержит всех потомков независимо от текущего состояния раскрытия раздела.
  const [sectionIndex, branchEndIndex] = getNavigationBranchRange(sectionItem);
  if (sectionIndex === -1) return false;

  const descendants = state.navigationItems.slice(
    sectionIndex + 1,
    branchEndIndex
  );
  for (const descendant of descendants) {
    // Сохранённые элементы сервер уже видит, а пустые черновики останутся только локальными и будут подняты после ответа.
    if (descendant.serverId !== null || !descendant.title.trim()) continue;
    const persistedDescendant = await getPersistedActionItem(descendant);
    if (!persistedDescendant) return false;
  }

  return true;
}

/** Удаляет локальную строку раздела и поднимает всё его содержимое на один уровень. */
function promoteSectionContentsLocally(
  sectionItem: KnowledgeBaseNavigationItem
): Set<string> {
  // Потомки остаются в прежнем порядке, поэтому достаточно убрать контейнер и уменьшить их глубину.
  const [sectionIndex, branchEndIndex] = getNavigationBranchRange(sectionItem);
  if (sectionIndex === -1) return new Set<string>();

  const descendants = state.navigationItems.slice(
    sectionIndex + 1,
    branchEndIndex
  );
  descendants.forEach(descendant => {
    // Только прямые дети меняют серверного родителя; более глубокие связи внутри веток сохраняются.
    if (descendant.parentId === sectionItem.serverId) {
      descendant.parentId = sectionItem.parentId;
    }
    descendant.depth = Math.max(descendant.depth - 1, 0);
  });

  state.navigationItems.splice(sectionIndex, 1);
  state.collapsedItemIds.delete(sectionItem.id);
  return new Set<string>([sectionItem.id]);
}

/** Открывает стандартное подтверждение переноса конкретного элемента в архив. */
async function openNavigationItemArchiveConfirmation(
  item: KnowledgeBaseNavigationItem
): Promise<void> {
  // Перед показом названия закрываем меню действий и гарантируем, что элемент уже сохранён.
  closeActionMenus();
  const persistedItem = await getPersistedActionItem(item);
  if (!persistedItem?.serverId) return;

  state.archiveDocumentItemId = persistedItem.id;
  state.archiveDocumentTitle = persistedItem.title;
  state.isArchiveConfirmOpened = true;
}

/** Открывает подтверждение архивации документа из верхнего меню. */
async function openSelectedDocumentArchiveConfirmation(): Promise<void> {
  // Верхнее меню работает через тот же обработчик, что и меню строки дерева.
  if (!selectedDocument.value) return;
  await openNavigationItemArchiveConfirmation(selectedDocument.value);
}

/** Закрывает подтверждение и очищает данные ожидающего архивации документа. */
function closeArchiveConfirmation(): void {
  // Следующее открытие модального окна не должно показывать название предыдущего документа.
  state.isArchiveConfirmOpened = false;
  state.archiveDocumentItemId = '';
  state.archiveDocumentTitle = '';
}

/** После подтверждения архивирует элемент с поведением, зависящим от его типа. */
async function confirmSelectedDocumentArchive(): Promise<void> {
  // Сохраняем ссылку на элемент до первого await: ModalConfirm сразу после события подтверждения запускает закрытие окна.
  const documentItem = state.navigationItems.find(
    item => item.id === state.archiveDocumentItemId
  );
  if (!documentItem?.serverId) return;

  try {
    // Новые дочерние элементы раздела должны попасть на сервер до его удаления из рабочего дерева.
    if (
      documentItem.type === 'section' &&
      !(await persistUnsavedSectionDescendants(documentItem))
    ) {
      return;
    }

    // Сервер архивирует документ с веткой либо только раздел с подъёмом его содержимого.
    const response = await knowledgeBaseApi.archiveDocument(
      documentItem.serverId
    );
    if (!response.ok || !response.data) throw new Error();

    const archivedItemIds =
      documentItem.type === 'section'
        ? promoteSectionContentsLocally(documentItem)
        : getNavigationBranchItemIds(documentItem);
    archivedItemIds.forEach(itemId => {
      // Таймеры удаляемых черновиков больше не должны отправлять запросы после архивации.
      const activeTimer = autosaveTimers.get(itemId);
      if (activeTimer) clearTimeout(activeTimer);
      autosaveTimers.delete(itemId);
    });
    if (documentItem.type === 'document') {
      // Для документа локально удаляется вся ветка, совпадающая с серверной архивацией.
      state.navigationItems = state.navigationItems.filter(
        item => !archivedItemIds.has(item.id)
      );
    }
    if (archivedItemIds.has(state.selectedItemId)) {
      // Холст закрывается только если архивирован открытый элемент или один из его родителей.
      disconnectDocumentCollaboration();
      state.selectedItemId = '';
      state.isDocumentOpened = false;
      state.isDocumentLoading = false;
      state.documentTitle = '';
      state.documentDescription = '';
      state.documentUpdatedAt = '';
      await replaceDocumentRoute(null);
    }
  } catch {
    // Ошибка не скрывает элемент из дерева, чтобы пользователь не потерял к нему доступ визуально.
    const itemName = documentItem.type === 'section' ? 'раздел' : 'документ';
    showMessage('', `Не удалось перенести ${itemName} в архив`, 'e');
  }
}

/** Обновляет дату черновика после изменения заголовка или описания. */
function markDocumentUpdated(): void {
  // На этапе верстки поля синхронизируются с выбранным элементом локального дерева.
  state.documentUpdatedAt = formatDateTime(new Date());
  const selectedDocument = state.navigationItems.find(
    item => item.id === state.selectedItemId && item.type === 'document'
  );

  if (selectedDocument) {
    // Название в дереве меняется одновременно с вводом в холсте.
    selectedDocument.title = state.documentTitle;
    selectedDocument.description = state.documentDescription;
    selectedDocument.updatedAt = state.documentUpdatedAt;
    scheduleNavigationItemSave(selectedDocument);
  }
}

/** Синхронизирует HTML-содержимое стандартного редактора с документом. */
function handleDocumentDescriptionUpdate(value: string): void {
  // Программная синхронизация уже выбранного документа не меняет дату обновления.
  if (value === state.documentDescription) return;

  // Tiptap возвращает готовый HTML: REST сохраняет fallback, а общая сессия — Yjs-состояние.
  state.documentDescription = value;
  state.documentUpdatedAt = formatDateTime(new Date());
  const documentItem = state.navigationItems.find(
    item => item.id === state.selectedItemId && item.type === 'document'
  );
  if (!documentItem) return;

  documentItem.description = value;
  documentItem.updatedAt = state.documentUpdatedAt;
  if (!isItemCollaborative(documentItem)) {
    // При недоступном WebSocket сохраняем прежний debounce полного HTML.
    scheduleNavigationItemSave(documentItem);
  }
}

/** Загружает изображение или медиафайл напрямую в хранилище базы знаний. */
async function uploadDocumentContentFile(file: File): Promise<string> {
  const mimeType = file.type || 'application/octet-stream';

  try {
    // API выдаёт одноразовый адрес для изолированного бакета базы знаний.
    const ticket = await knowledgeBaseApi.createContentUpload({
      fileName: file.name,
      mimeType,
      size: file.size
    });

    if (!ticket.ok || !ticket.data?.presignedUrl || !ticket.data?.publicUrl) {
      throw new Error(`Не удалось подготовить загрузку файла «${file.name}»`);
    }

    // Браузер передаёт файл сразу в MinIO, а в HTML документа попадает только постоянная ссылка.
    const uploadResponse = await fetch(ticket.data.presignedUrl, {
      method: 'PUT',
      headers: { 'Content-Type': mimeType },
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
    showMessage('', message, 'e');
    throw error;
  }
}

/** Возобновляет автосохранение документа после завершения загрузки файлов редактора. */
function handleDocumentContentUploadingChange(isUploading: boolean): void {
  const wasUploading = state.isDocumentContentUploading;
  state.isDocumentContentUploading = isUploading;

  if (!wasUploading || isUploading) return;

  const item = state.navigationItems.find(
    candidate =>
      candidate.id === state.selectedItemId && candidate.type === 'document'
  );
  if (item?.title.trim() && !isItemCollaborative(item)) {
    // После вставки постоянной ссылки сразу сохраняем итоговый HTML документа.
    scheduleNavigationItemSave(item, 0);
  }
}

/** Ставит сохранение элемента в очередь после короткой паузы во вводе. */
function scheduleNavigationItemSave(
  item: KnowledgeBaseNavigationItem,
  delay = AUTOSAVE_DELAY_MS
): void {
  // Каждый новый ввод заменяет предыдущий таймер, поэтому сервер получает итоговое состояние, а не запрос на каждую клавишу.
  const activeTimer = autosaveTimers.get(item.id);
  if (activeTimer) clearTimeout(activeTimer);
  autosaveTimers.delete(item.id);

  if (!item.title.trim()) return;

  const timer = setTimeout(() => {
    // Удаляем отработавший таймер до запроса, чтобы принудительное сохранение не запускало его повторно.
    autosaveTimers.delete(item.id);
    void saveNavigationItem(item.id);
  }, delay);
  autosaveTimers.set(item.id, timer);
}

/** Создаёт новый элемент на сервере либо обновляет уже сохранённую запись. */
async function saveNavigationItem(
  itemId: string,
  keepalive = false
): Promise<void> {
  // Ищем актуальный объект по локальному идентификатору: выбранный документ за время ожидания мог измениться.
  const item = state.navigationItems.find(candidate => candidate.id === itemId);
  if (!item || !item.title.trim()) return;

  if (
    !keepalive &&
    state.isDocumentContentUploading &&
    itemId === state.selectedItemId
  ) {
    // Во время загрузки не фиксируем промежуточный HTML без будущей постоянной ссылки.
    pendingSaveItemIds.add(itemId);
    return;
  }

  if (savingItemIds.has(itemId)) {
    // Если предыдущий запрос ещё выполняется, запоминаем необходимость отправить самое свежее состояние сразу после него.
    pendingSaveItemIds.add(itemId);
    return;
  }

  savingItemIds.add(itemId);
  pendingSaveItemIds.delete(itemId);
  const wasNewItem = item.serverId === null;
  const savesContentThroughRest =
    item.type === 'document' &&
    item.isContentLoaded &&
    !isItemCollaborative(item);
  const savedTitle = item.title.trim();
  const savedDescription = item.description;

  try {
    // Первый запрос создаёт запись, все последующие меняют именно её по полученному серверному идентификатору.
    const response =
      item.serverId === null
        ? await knowledgeBaseApi.createDocument(
            {
              title: savedTitle,
              kind: item.type,
              content:
                item.type === 'document' && item.isContentLoaded
                  ? savedDescription
                  : '',
              parentId: item.parentId
            },
            keepalive
          )
        : await knowledgeBaseApi.updateDocument(
            item.serverId,
            {
              title: savedTitle,
              ...(savesContentThroughRest ? { content: savedDescription } : {})
            },
            keepalive
          );

    if (!response.ok || !response.data) return;

    item.serverId = response.data.id;
    item.isFavorite = response.data.isFavorite ?? item.isFavorite;
    if (wasNewItem) {
      // Повторная синхронизация запускается уже после привязки локального черновика к серверному ID.
      scheduleRealtimeNavigationRefresh();
    }
    const hasNewerChanges =
      item.title.trim() !== savedTitle ||
      (savesContentThroughRest && item.description !== savedDescription);

    if (state.selectedItemId === item.id && item.type === 'document') {
      // После первого сохранения адрес сразу становится доступным для копирования и восстановления страницы.
      void replaceDocumentRoute(item.serverId);
      if (wasNewItem) {
        // Сервер уже получил исходный HTML, поэтому документ безопасно переключается на Yjs.
        void connectDocumentCollaboration(item);
      }
    }

    if (!hasNewerChanges) {
      // Серверная дата становится итоговой только когда во время запроса пользователь не внёс новое изменение.
      item.updatedAt = formatDateTime(new Date(response.data.updatedAt));
      if (state.selectedItemId === item.id) {
        state.documentUpdatedAt = item.updatedAt;
      }
    }
  } catch {
    // При временной сетевой ошибке оставляем локальные данные на месте: следующий ввод снова запустит сохранение той же записи.
  } finally {
    // После завершения запроса повторяем сохранение, если за это время появился более свежий вариант документа.
    savingItemIds.delete(itemId);
    const hasPendingSave = pendingSaveItemIds.delete(itemId);
    const hasNewerChanges =
      item.title.trim() !== savedTitle ||
      (savesContentThroughRest && item.description !== savedDescription);
    if ((hasPendingSave || hasNewerChanges) && item.title.trim()) {
      scheduleNavigationItemSave(item, 0);
    }
  }
}

/** Принудительно запускает все отложенные сохранения перед уходом со страницы. */
function flushPendingSaves(): void {
  // Запросы помечены keepalive и могут завершиться даже при немедленной перезагрузке вкладки браузера.
  autosaveTimers.forEach((timer, itemId) => {
    clearTimeout(timer);
    autosaveTimers.delete(itemId);
    void saveNavigationItem(itemId, true);
  });
}

/** Преобразует серверное дерево в строки навигации, сохраняя уровень вложенности. */
function flattenDocuments(
  documents: IKnowledgeBaseDocument[]
): KnowledgeBaseNavigationItem[] {
  const result: KnowledgeBaseNavigationItem[] = [];
  const stack = documents.map(document => ({ document, depth: 0 })).reverse();

  while (stack.length) {
    const { document, depth } = stack.pop()!;
    result.push({
      id: `${document.kind}-${document.id}`,
      serverId: document.id,
      parentId: document.parentId,
      depth,
      type: document.kind,
      title: document.title,
      description: document.content || '',
      updatedAt: formatDateTime(new Date(document.updatedAt)),
      isFavorite: document.isFavorite ?? false,
      isContentLoaded: document.content !== undefined
    });

    // Обратная вставка детей сохраняет серверный порядок при обработке через LIFO-стек.
    const children = document.children || [];
    for (let index = children.length - 1; index >= 0; index -= 1) {
      stack.push({ document: children[index], depth: depth + 1 });
    }
  }

  return result;
}

/** Загружает документы и разделы, которые были сохранены в отдельном сервисе ранее. */
async function loadDocuments(): Promise<boolean> {
  // Первый запрос получает только лёгкий индекс; HTML будет загружен после выбора конкретного документа.
  const response = await knowledgeBaseApi.getDocuments({
    includeContent: false
  });
  if (!response.ok || !response.data) return false;

  state.navigationItems = flattenDocuments(response.data.items);
  resetNavigationPagination();
  await openDocumentFromRoute();
  return true;
}

/** Определяет, нельзя ли заменять локальное название ответом фонового refresh. */
function hasPendingLocalSave(item: KnowledgeBaseNavigationItem): boolean {
  // Таймер и выполняющийся запрос означают, что пользовательский ввод ещё новее серверного индекса.
  return autosaveTimers.has(item.id) || savingItemIds.has(item.id);
}

/** Определяет, какой локальный экземпляр одного серверного элемента должен сохранить идентичность после refresh. */
function getRefreshIdentityPriority(item: KnowledgeBaseNavigationItem): number {
  // Активный элемент важнее фонового сохранения, поскольку его ID удерживает открытый редактор.
  if (item.id === state.selectedItemId) return 2;
  // Сохраняемый экземпляр должен остаться доступен асинхронному запросу до его завершения.
  return hasPendingLocalSave(item) ? 1 : 0;
}

/** Возвращает серверное дерево вместе с ещё не созданными локальными черновиками. */
function mergeLocalDrafts(
  refreshedItems: KnowledgeBaseNavigationItem[],
  previousItems: KnowledgeBaseNavigationItem[]
): KnowledgeBaseNavigationItem[] {
  // Обратный обход сохраняет исходный порядок при вставке каждого черновика в начало уровня.
  const mergedItems = [...refreshedItems];
  const drafts = previousItems.filter(item => item.serverId === null);
  for (let index = drafts.length - 1; index >= 0; index -= 1) {
    const draft = drafts[index];
    const parentIndex =
      draft.parentId === null
        ? -1
        : mergedItems.findIndex(item => item.serverId === draft.parentId);

    if (parentIndex === -1) {
      // Черновик без доступного родителя остаётся в корне и не исчезает из-за чужого события.
      draft.parentId = null;
      draft.depth = 0;
      mergedItems.unshift(draft);
      continue;
    }

    // Вложенный черновик остаётся первым ребёнком актуального серверного родителя.
    draft.depth = mergedItems[parentIndex].depth + 1;
    mergedItems.splice(parentIndex + 1, 0, draft);
  }
  return mergedItems;
}

/** Обновляет структуру из API, не размонтируя активный collaborative-редактор. */
async function refreshNavigationFromRealtime(): Promise<void> {
  // Лёгкий индекс содержит только структуру и не загружает HTML всех документов повторно.
  const requestSequence = ++realtimeNavigationRefreshSequence;
  const response = await knowledgeBaseApi.getDocuments({
    includeContent: false
  });
  if (
    requestSequence !== realtimeNavigationRefreshSequence ||
    !response.ok ||
    !response.data
  ) {
    return;
  }

  const previousItems = state.navigationItems;
  const previousByServerId = new Map<number, KnowledgeBaseNavigationItem>();
  previousItems.forEach(item => {
    if (item.serverId === null) return;

    const previousItem = previousByServerId.get(item.serverId);
    // При гонке создания дерево кратко может содержать локальную и серверную строки одного документа.
    if (
      !previousItem ||
      getRefreshIdentityPriority(item) >
        getRefreshIdentityPriority(previousItem)
    ) {
      previousByServerId.set(item.serverId, item);
    }
  });
  const refreshedItems = flattenDocuments(response.data.items);

  refreshedItems.forEach(item => {
    // Загруженный HTML и незавершённое название принадлежат текущей вкладке и не должны сбрасываться индексом.
    const previousItem = previousByServerId.get(item.serverId as number);
    if (!previousItem) return;
    // Локальный ID сохраняет выбор и не позволяет realtime-событию закрыть документ автора.
    item.id = previousItem.id;
    if (previousItem.isContentLoaded) {
      item.description = previousItem.description;
      item.isContentLoaded = true;
    }
    if (hasPendingLocalSave(previousItem)) item.title = previousItem.title;
  });

  state.navigationItems = mergeLocalDrafts(refreshedItems, previousItems);
  resetNavigationPagination();

  const selectedItem = state.navigationItems.find(
    item => item.id === state.selectedItemId
  );
  if (!selectedItem) {
    // Удалённо архивированный документ закрывается, а его WebSocket-комната освобождается.
    disconnectDocumentCollaboration();
    state.selectedItemId = '';
    state.isDocumentOpened = false;
    state.documentTitle = '';
    state.documentDescription = '';
    state.documentUpdatedAt = '';
    void replaceDocumentRoute(null);
    return;
  }

  if (selectedItem.type === 'document') {
    // Yjs остаётся источником активного текста, а серверный индекс обновляет название и структуру.
    selectedItem.description = state.documentDescription;
    selectedItem.isContentLoaded = true;
    if (!hasPendingLocalSave(selectedItem)) {
      state.documentTitle = selectedItem.title;
    }
  }
}

/** Объединяет частые серверные операции дерева в один лёгкий refresh. */
function scheduleRealtimeNavigationRefresh(): void {
  // Один пользователь может создать и сразу переместить документ — клиенту достаточно конечного состояния.
  if (realtimeNavigationRefreshTimer) {
    clearTimeout(realtimeNavigationRefreshTimer);
  }
  realtimeNavigationRefreshTimer = setTimeout(() => {
    realtimeNavigationRefreshTimer = null;
    void refreshNavigationFromRealtime();
  }, 120);
}

/** Применяет персональное избранное без повторной загрузки всего дерева. */
function handleRealtimeFavoriteChanged(
  event: IKnowledgeBaseFavoriteChangedEvent
): void {
  // Один объект используется в основном дереве и вычисляемом блоке «Избранное».
  const item = state.navigationItems.find(
    candidate => candidate.serverId === event.documentId
  );
  if (item) item.isFavorite = event.isFavorite;
}

/** Показывает подтверждённую сервером дату сохранения совместного текста. */
function handleRealtimeContentUpdated(
  event: IKnowledgeBaseContentUpdatedEvent
): void {
  // Сам текст уже применён Yjs; отдельное событие нужно только для метаданных экрана.
  const item = state.navigationItems.find(
    candidate => candidate.serverId === event.documentId
  );
  if (!item) return;
  item.updatedAt = formatDateTime(new Date(event.updatedAt));
  if (item.id === state.selectedItemId) {
    state.documentUpdatedAt = item.updatedAt;
  }
}

/** Один раз регистрирует обработчики Socket.IO после успешной REST-авторизации. */
function connectRealtimeEvents(): void {
  // Повторный health-check использует уже открытый socket и не дублирует listeners.
  knowledgeBaseRealtime.connect();
  if (realtimeHandlersRegistered) return;
  realtimeHandlersRegistered = true;
  knowledgeBaseRealtime.onConnected(scheduleRealtimeNavigationRefresh);
  knowledgeBaseRealtime.onTreeChanged(scheduleRealtimeNavigationRefresh);
  knowledgeBaseRealtime.onFavoriteChanged(handleRealtimeFavoriteChanged);
  knowledgeBaseRealtime.onContentUpdated(handleRealtimeContentUpdated);
  // Закрывает окно между первым GET дерева и асинхронной установкой Socket.IO.
  scheduleRealtimeNavigationRefresh();
}

/** Планирует повторную проверку после временной ошибки подключения к сервису. */
function scheduleServiceRetry(): void {
  // Одновременно держим только один таймер, чтобы недоступный сервис не создавал параллельные запросы.
  if (serviceRetryTimer) return;

  serviceRetryTimer = setTimeout(() => {
    // Перед новой проверкой освобождаем ссылку, чтобы при повторной ошибке можно было запланировать следующий цикл.
    serviceRetryTimer = null;
    void checkService();
  }, SERVICE_RETRY_DELAY_MS);
}

/** Отменяет отложенную проверку после восстановления сервиса или ухода со страницы. */
function clearServiceRetry(): void {
  // Очистка исключает лишний запрос, если соединение уже восстановилось.
  if (!serviceRetryTimer) return;
  clearTimeout(serviceRetryTimer);
  serviceRetryTimer = null;
}

/** Форматирует дату обновления документа как dd.mm.yyyy, hh:mm. */
function formatDateTime(value: Date): string {
  // Ручная сборка гарантирует одинаковый формат независимо от настроек браузера.
  const day = String(value.getDate()).padStart(2, '0');
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const year = value.getFullYear();
  const hours = String(value.getHours()).padStart(2, '0');
  const minutes = String(value.getMinutes()).padStart(2, '0');

  return `${day}.${month}.${year}, ${hours}:${minutes}`;
}

/** Проверяет подключение нового раздела к отдельному backend-сервису. */
async function checkService(): Promise<void> {
  try {
    // Health endpoint публичный и подходит для проверки прокси до загрузки данных.
    const response = await knowledgeBaseApi.getHealth();
    const serviceIsAvailable = response.ok && response.data?.ok === true;
    state.available = serviceIsAvailable && (await loadDocuments());
  } catch {
    // Сетевая ошибка отображается локально и не влияет на другие разделы ERP.
    state.available = false;
  } finally {
    // Завершаем локальное состояние загрузки при любом результате запроса.
    state.loading = false;
    if (state.available) {
      clearServiceRetry();
      connectRealtimeEvents();
    } else {
      scheduleServiceRetry();
    }
  }
}

/** Инициализирует страницу и включает страховочное сохранение перед закрытием вкладки. */
async function initializePage(): Promise<void> {
  // Слушатель нужен для случая, когда пользователь обновляет браузер раньше, чем закончилась задержка автосохранения.
  window.addEventListener('beforeunload', flushPendingSaves);
  await checkService();
}

/** Освобождает слушатель страницы и отправляет оставшиеся изменения. */
function disposePage(): void {
  // При обычной навигации внутри ERP Vue вызывает этот обработчик до уничтожения редактора.
  window.removeEventListener('beforeunload', flushPendingSaves);
  clearServiceRetry();
  if (realtimeNavigationRefreshTimer) {
    clearTimeout(realtimeNavigationRefreshTimer);
    realtimeNavigationRefreshTimer = null;
  }
  // Уже отправленный запрос после уничтожения страницы не должен применить устаревшее дерево.
  realtimeNavigationRefreshSequence += 1;
  knowledgeBaseRealtime.disconnect();
  disconnectDocumentCollaboration();
  flushPendingSaves();
}

onMounted(initializePage);
onBeforeUnmount(disposePage);
watch(getRouteDocumentParameter, openDocumentFromRoute);
watch(() => state.search, resetNavigationPagination);
</script>

<style scoped>
:global(html:has(.knowledge-base-page-shell)),
:global(body:has(.knowledge-base-page-shell)) {
  overflow: hidden;
}

.knowledge-base-page {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  height: calc(100vh - 150px);
  height: calc(100dvh - 150px);
  min-height: 0;
  margin-top: 5px;
  overflow: hidden;
}

.knowledge-base-page--loading {
  pointer-events: none;
}

.knowledge-base-page__loading-toolbar {
  display: flex;
  width: 100%;
  gap: 10px;
}

.knowledge-base-page__loading-search {
  width: 100%;
  height: 40px;
  border-radius: 5px;
}

.knowledge-base-page__loading-create {
  width: 40px;
  min-width: 40px;
  height: 40px;
  border-radius: 5px;
}

.knowledge-base-page__loading-navigation {
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 5px;
}

.knowledge-base-page__loading-navigation-row {
  width: 100%;
  height: 32px;
  border-radius: 5px;
}

.knowledge-base-page__loading-navigation-row--nested {
  width: calc(100% - 20px);
  margin-left: 20px;
}

.knowledge-base-page__navigation-wrap {
  position: relative;
  z-index: 3;
  width: 263px;
  height: 100%;
  min-height: 0;
  flex-shrink: 0;
  border-radius: 5px;
  background: var(--surface-overlay);
  transition: width 0.25s ease;
}

.knowledge-base-page__navigation-wrap--collapsed {
  width: 64px;
}

.knowledge-base-page__navigation {
  position: relative;
  display: flex;
  width: 100%;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  flex-direction: column;
  gap: 12px;
  padding: 10px;
  overflow: hidden;
  border-radius: 5px;
  background: var(--surface-input-primary);
  transition:
    padding 0.25s ease,
    background-color 0.25s ease;
}

.knowledge-base-page__navigation--collapsed {
  padding: 10px 6px;
}

.knowledge-base-page__collapse-button {
  position: absolute;
  top: 50%;
  right: -10px;
  z-index: 4;
  display: flex;
  width: 20px;
  height: 20px;
  padding: 0;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background-color: var(--surface-overlay);
  box-shadow: 0 0 22px 0 #00000012;
  color: var(--text-primary);
  cursor: pointer;
  transform: translateY(-50%);
  transition: all 0.2s ease;
}

.knowledge-base-page__collapse-button:hover {
  background: var(--table-surface-hover);
}

.knowledge-base-page__toolbar {
  display: flex;
  width: 100%;
  height: 40px;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
  transition: opacity 0.2s ease;
}

.knowledge-base-page__root-drop-target {
  position: absolute;
  top: 62px;
  right: 10px;
  left: 10px;
  z-index: 5;
  height: 44px;
}

.knowledge-base-page__root-drop-target::after {
  position: absolute;
  top: 34px;
  right: 5px;
  left: 5px;
  height: 1px;
  background: transparent;
  content: '';
}

.knowledge-base-page__root-drop-target--active::after {
  background: var(--border-hover, #9cbeff);
}

.knowledge-base-page__toolbar--collapsed {
  justify-content: center;
}

.knowledge-base-page__search {
  min-width: 0;
  flex: 1;
}

.knowledge-base-page__create-select {
  --width: 40px;
  width: 40px;
  min-width: 40px;
  flex-shrink: 0;
}

.knowledge-base-page__toolbar
  :deep(.knowledge-base-page__create-button.button-yui-kit) {
  width: 40px;
  min-width: 40px;
  height: 40px;
  padding-inline: 0;
  flex-shrink: 0;
  justify-content: center;
  gap: 0 !important;
}

.knowledge-base-page__create-select :deep(.select-list-yui-kit__list) {
  width: 180px;
  padding: 5px;
  border: 0;
  box-shadow: 0 4px 9.8px 0 #0000000d;
}

.knowledge-base-page__create-options {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.knowledge-base-page__create-option {
  display: flex;
  width: 100%;
  min-height: 40px;
  padding: 8px 10px;
  align-items: center;
  gap: 5px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text-primary);
  font: inherit;
  font-size: 14px;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
}

.knowledge-base-page__create-option-icon {
  display: inline-flex;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
}

.knowledge-base-page__create-option:hover {
  background: var(--action-secondary-hover-bg);
}

.knowledge-base-page__create-option:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: -2px;
}

.knowledge-base-page__documents {
  display: flex;
  width: 100%;
  min-height: 0;
  flex: 1;
  box-sizing: border-box;
  flex-direction: column;
  gap: 5px;
  padding: 5px;
  overflow: hidden auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.knowledge-base-page__favorites {
  display: flex;
  width: 100%;
  min-height: 26px;
  padding: 5px;
  flex-shrink: 0;
  align-items: center;
  gap: 5px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text-disabled, #b8b8b8);
  font: inherit;
  font-size: 14px;
  font-weight: 400;
  line-height: 16px;
  cursor: pointer;
}

.knowledge-base-page__favorites-title {
  min-width: 0;
  flex: 0 1 auto;
  overflow: hidden;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.knowledge-base-page__favorites-arrow {
  flex-shrink: 0;
}

.knowledge-base-page__navigation-item {
  position: relative;
  display: flex;
  width: 100%;
  min-height: 32px;
  box-sizing: border-box;
  padding: 5px;
  flex-shrink: 0;
  align-items: center;
  gap: 5px;
  border-radius: 5px;
  color: var(--text-primary);
  cursor: pointer;
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
}

.knowledge-base-page__navigation-item:hover:not(
    .knowledge-base-page__navigation-item--selected
  ):not(.knowledge-base-page__navigation-item--drop-target) {
  background: var(--action-secondary-hover-bg, #f2f7ff);
}

.knowledge-base-page__navigation-item--selected {
  background: var(--action-secondary-pressed-bg, #ecf3ff);
  color: var(--text-brand, #77a6ff);
}

.knowledge-base-page__navigation-item[draggable='true'] {
  cursor: grab;
}

.knowledge-base-page__navigation-item--dragging {
  cursor: grabbing;
}

.knowledge-base-page__navigation-item--drop-target {
  background: transparent;
}

.knowledge-base-page__navigation-item--drop-target::after {
  position: absolute;
  right: 0;
  bottom: -3px;
  left: 0;
  height: 1px;
  background: var(--border-hover, #9cbeff);
  content: '';
}

.knowledge-base-page__navigation-item--favorite {
  padding-left: 26px;
}

.knowledge-base-page__navigation-item-icon {
  display: inline-flex;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  color: var(--text-disabled, #b8b8b8);
}

.knowledge-base-page__navigation-item-folder {
  transform: none;
}

.knowledge-base-page__navigation-item-favorite-icon {
  color: var(--status-warning, #ffb833);
}

.knowledge-base-page__navigation-item-favorite-icon :deep(path) {
  fill: var(--status-warning, #ffb833);
  stroke: var(--status-warning, #ffb833);
}

.knowledge-base-page__navigation-item-title {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.knowledge-base-page__navigation-item-title--section {
  flex: 0 1 auto;
  color: var(--text-disabled, #b8b8b8);
}

.knowledge-base-page__section-title-input {
  width: 100%;
  min-width: 0;
  height: 24px;
  box-sizing: border-box;
  flex: 1;
  padding: 1px 4px;
  border: 1px solid var(--border-hover, #9cbeff);
  border-radius: 3px;
  outline: 0;
  background: var(--surface-overlay, #fff);
  color: var(--text-primary, #181818);
  font: inherit;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
}

.knowledge-base-page__section-toggle {
  display: inline-flex;
  width: 12px;
  height: 12px;
  padding: 0;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: var(--text-disabled, #b8b8b8);
  cursor: pointer;
}

.knowledge-base-page__navigation-item-actions {
  display: flex;
  margin-left: auto;
  flex-shrink: 0;
  align-items: center;
  gap: 10px;
  opacity: 0;
  pointer-events: none;
}

.knowledge-base-page__navigation-item:hover
  .knowledge-base-page__navigation-item-actions,
.knowledge-base-page__navigation-item--menu-open
  .knowledge-base-page__navigation-item-actions {
  opacity: 1;
  pointer-events: auto;
}

.knowledge-base-page__navigation-item-action {
  display: inline-flex;
  width: 16px;
  height: 16px;
  padding: 0;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: var(--text-disabled, #b8b8b8);
  cursor: pointer;
}

.knowledge-base-page__navigation-menu-select {
  --width: 16px;
  width: 16px;
  min-width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.knowledge-base-page__navigation--collapsed
  :is(
    .knowledge-base-page__favorites-title,
    .knowledge-base-page__favorites-arrow,
    .knowledge-base-page__navigation-item-title,
    .knowledge-base-page__section-toggle,
    .knowledge-base-page__navigation-item-actions
  ) {
  display: none;
}

.knowledge-base-page__navigation--collapsed
  :is(.knowledge-base-page__favorites, .knowledge-base-page__navigation-item) {
  justify-content: center;
}

.knowledge-base-page__navigation--collapsed
  .knowledge-base-page__navigation-item--favorite {
  padding-left: 5px;
}

.knowledge-base-page__documents::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.knowledge-base-page__navigation-pagination {
  display: flex;
  width: 100%;
  flex-shrink: 0;
  flex-direction: column;
  gap: 5px;
}

.knowledge-base-page__navigation-pagination-row {
  width: 100%;
  height: 32px;
  border-radius: 5px;
}

.knowledge-base-page__workspace {
  position: relative;
  z-index: 2;
  display: flex;
  height: 100%;
  min-width: 0;
  flex: 1;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

/* Панель выделенного текста должна отображаться поверх навигации базы знаний. */
.knowledge-base-page__workspace:has(.formatting-toolbar) {
  z-index: 5;
}

.knowledge-base-page__document {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  box-sizing: border-box;
  flex-direction: column;
  overflow: hidden;
  border-radius: 5px;
  background: var(--surface-overlay, #fff);
}

.knowledge-base-page__document-scroll {
  display: flex;
  width: 100%;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  flex-direction: column;
  padding: 30px 60px;
  overflow: hidden auto;
  overscroll-behavior: contain;
}

.knowledge-base-page__document-skeleton {
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 12px;
}

.knowledge-base-page__document-skeleton-meta {
  width: 160px;
  height: 20px;
  margin-bottom: 10px;
  border-radius: 5px;
}

.knowledge-base-page__document-skeleton-title {
  width: min(55%, 520px);
  height: 32px;
  margin-bottom: 8px;
  border-radius: 5px;
}

.knowledge-base-page__document-skeleton-line {
  width: 100%;
  height: 20px;
  border-radius: 5px;
}

.knowledge-base-page__document-skeleton-line--short {
  width: 68%;
}

.knowledge-base-page__editor-skeleton {
  display: flex;
  width: 100%;
  min-height: 180px;
  box-sizing: border-box;
  flex-direction: column;
  gap: 12px;
  padding: 15px 0;
}

.knowledge-base-page__document-meta {
  display: flex;
  width: 100%;
  height: 24px;
  margin-bottom: 10px;
  flex-shrink: 0;
  align-items: center;
}

.knowledge-base-page__document-actions {
  display: flex;
  height: 24px;
  margin-left: auto;
  flex-shrink: 0;
  align-items: center;
  gap: 10px;
}

.knowledge-base-page__document-action {
  display: inline-flex;
  width: 24px;
  min-width: 24px;
  height: 24px;
  padding: 0;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: var(--text-disabled, #b8b8b8);
  cursor: pointer;
}

.knowledge-base-page__document-action--active {
  color: var(--status-warning, #ffb833);
}

.knowledge-base-page__document-action--active :deep(path),
.knowledge-base-page__document-menu-option--favorite-active :deep(path) {
  fill: var(--status-warning, #ffb833);
  stroke: var(--status-warning, #ffb833);
}

.knowledge-base-page__document-menu-select {
  --width: 24px;
  width: 24px;
  min-width: 24px;
  height: 24px;
  flex-shrink: 0;
}

.knowledge-base-page__document-menu-select :deep(.select-list-yui-kit__list),
.knowledge-base-page__navigation-menu-select :deep(.select-list-yui-kit__list) {
  left: anchor(right);
  width: 220px;
  padding: 5px;
  border: 0;
  box-shadow: 0 4px 9.8px 0 #0000000d;
  transform: translateX(-100%);
}

.knowledge-base-page__document-menu-options {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.knowledge-base-page__document-menu-option {
  display: flex;
  width: 100%;
  min-height: 40px;
  padding: 8px 10px;
  align-items: center;
  gap: 5px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text-primary);
  font: inherit;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
}

.knowledge-base-page__document-menu-option:hover {
  background: var(--action-secondary-hover-bg, #f2f7ff);
}

.knowledge-base-page__document-menu-option:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: -2px;
}

.knowledge-base-page__document-menu-option :deep(svg) {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.knowledge-base-page__document-title {
  width: 100%;
  box-sizing: border-box;
  border: 0;
  border-radius: 0;
  outline: 0;
  background: transparent;
  color: var(--text-primary, #181818);
  font-family: inherit;
  font-weight: 400;
  padding: 0 0 15px;
  font-size: 24px;
  line-height: 32px;
}

.knowledge-base-page__document-description {
  width: 100%;
  min-height: 180px;
  box-sizing: border-box;
  flex: 1 0 auto;
  padding: 15px 0;
  color: var(--text-primary, #181818);
}

.knowledge-base-page__document-title::placeholder {
  color: var(--text-disabled, #b8b8b8);
  opacity: 1;
}

.knowledge-base-page__document-description :deep(.tiptap) {
  min-height: 100%;
  color: var(--text-primary, #181818);
  font-size: 16px;
  font-weight: 400;
  line-height: 24px;
}

.knowledge-base-page__document-description
  :deep(.tiptap p.is-editor-empty:first-child::before) {
  color: var(--text-disabled, #b8b8b8);
}

.knowledge-base-page__divider {
  width: 100%;
  height: 1px;
  flex-shrink: 0;
  background: var(--border-table, #e7e7e7);
}

.knowledge-base-page__document-updated {
  margin: 0;
  color: var(--text-disabled, #b8b8b8);
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
}

.knowledge-base-page__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--text-disabled, #b8b8b8);
  text-align: center;
}

.knowledge-base-page__empty-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  color: var(--text-disabled, #b8b8b8);
}

.knowledge-base-page__empty-text {
  display: flex;
  margin: 0;
  flex-direction: column;
  color: var(--text-disabled, #b8b8b8);
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
}

.knowledge-base-page__unavailable {
  color: var(--text-disabled, #b8b8b8);
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
}
</style>

<style>
.theme-dark .knowledge-base-page__favorites:hover,
.theme-dark .knowledge-base-page__favorites:hover .icon-yui-kit {
  color: var(--text-white, #fff);
}

.theme-dark
  .knowledge-base-page__navigation-item:hover:not(
    .knowledge-base-page__navigation-item--selected
  ):not(.knowledge-base-page__navigation-item--drop-target)
  :is(
    .knowledge-base-page__navigation-item-title,
    .knowledge-base-page__navigation-item-icon,
    .knowledge-base-page__section-toggle,
    .knowledge-base-page__navigation-item-action,
    .icon-yui-kit
  ) {
  color: var(--text-white, #fff);
}

.theme-dark
  .knowledge-base-page__navigation-item:hover:not(
    .knowledge-base-page__navigation-item--selected
  ):not(.knowledge-base-page__navigation-item--drop-target)
  .knowledge-base-page__navigation-item-favorite-icon
  path {
  fill: var(--text-white, #fff);
  stroke: var(--text-white, #fff);
}

.theme-dark .knowledge-base-page__navigation-item--selected,
.theme-dark
  .knowledge-base-page__navigation-item--selected
  .knowledge-base-page__navigation-item-icon,
.theme-dark
  .knowledge-base-page__navigation-item--selected
  .knowledge-base-page__navigation-item-title,
.theme-dark .knowledge-base-page__navigation-item--selected .icon-yui-kit {
  color: var(--text-brand, #9cbeff);
}

.theme-dark
  .knowledge-base-page__navigation-item--selected
  .knowledge-base-page__navigation-item-favorite-icon
  path {
  fill: var(--text-brand, #9cbeff);
  stroke: var(--text-brand, #9cbeff);
}
</style>
