<template>
  <div v-if='characteristics'>
    <tbody>
      <tr v-if='characteristics.length'>
        <td>Д</td>
        <td>мм</td>
        <td>{{ characteristics.length }}</td>
      </tr>
      <tr v-if='characteristics?.width'>
        <td>Ш</td>
        <td>мм</td>
        <td>{{ characteristics.width }}</td>
      </tr>
      <tr v-if='characteristics?.height'>
        <td>В</td>
        <td>мм</td>
        <td>{{ characteristics.height }}</td>
      </tr>
      <tr v-if='characteristics?.wallThickness'>
        <td>ТС</td>
        <td>мм</td>
        <td>{{ characteristics.wallThickness }}</td>
      </tr>
      <tr v-if='characteristics?.outsideDiameter'>
        <td>НД</td>
        <td>мм</td>
        <td>{{ characteristics.outsideDiameter }}</td>
      </tr>
      <tr v-if='characteristics?.thickness'>
        <td>Т</td>
        <td>мм</td>
        <td>{{ characteristics.thickness }}</td>
      </tr>
      <tr v-if='characteristics?.areaCrossSectional'>
        <td>ПС</td>
        <td>м.кв</td>
        <td>{{ characteristics.areaCrossSectional }}</td>
      </tr>
    </tbody>
  </div>
  <p v-else class='center'>-</p>
</template>


<script>
export default {
  props: {
    characteristics: {
      type: Object
    },
  },
}
</script>

<style scoped>
td {
  padding: 3px;
}
</style>