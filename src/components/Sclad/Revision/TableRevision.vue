<template>
	<div class="table_content">
		<h3>История изменений</h3>
		<table>
			<tr>
				<th>№</th>
				<th>Название/Примечание</th>
				<th>Ответственный</th>
				<th>Было</th>
				<th>Стало</th>
				<th>Дата и Время изменения</th>
			</tr>
			<tr>
				<td colspan="6">
          <Search 
            :placeholder="'Поиск по Наименованию'"
            @unmount='keySearch' 
          />
        </td>
			</tr>
			<tr v-for="(item, key) of sort_revision" :key="key">
				<td class="center">{{ key + 1 }}</td>
				<td>{{ item.description }}</td>
				<td class="center">{{ getUserLogin(item.user_id) }}</td>
				<td class="center">{{ item.last_count }}</td>
				<td class="center">{{ item.new_count }}</td>
				<td class="center" v-html="getTimer(item.createdAt)"></td>
			</tr>
		</table>
	</div>
</template>

<script>
import { getReversDate } from '@/js/';
import { mapActions, mapGetters } from 'vuex';

export default {
	props: {
		sort_revision: []
	},
	computed: mapGetters(['getUsers']),
	methods: {
		...mapActions([
      'getAllUsers'
    ]),
		getTimer(dateCreate) {
      const { date, time } = getReversDate(dateCreate);
      return `<strong>${date}</strong> <br> <small>${time}</small>`;
    },
		keySearch(key) {
			this.$emit('unmount', key);
		},
		getUserLogin(user_id) {
			for (const user of this.getUsers) {
				if (user_id == user.id ) return user.login;
			}

			return '-';
		}
	},
	async mounted() {
		await this.getAllUsers(true);
	}
}
</script>

<style>

</style>