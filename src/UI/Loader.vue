<template>
  <YLoader />
</template>
<script>
import { onMounted, onUnmounted } from 'vue';

let x = 0
console.log(++x);
onMounted(()=>{
  console.log('start');
})

onUnmounted(()=>{
  console.log('finish');
})
</script>