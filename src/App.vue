<script setup lang="ts">
</script>

<template>
  <header>
    <h2> Common header</h2>

    <!-- <div class="wrapper">
      <HelloWorld msg="You did it!" />
    </div> -->
  </header>
  
  <nav>
    <RouterLink to="/">Go to Home</RouterLink>
    <RouterLink to="/search">Search</RouterLink>
    <RouterLink to="/catalog/brakes">Go to catalog</RouterLink>
    <RouterLink to="/part/brake-pads-bosch">Existed parts</RouterLink>
    <!-- TODO remove then, DEV goal -->
    <RouterLink to="/dasdasd/brake-broken-route">Path to 404</RouterLink>
  </nav>
  <main>
    <RouterView />
  </main>

</template>

<style scoped>
header {
  line-height: 1.5;
}

.logo {
  display: block;
  margin: 0 auto 2rem;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  .logo {
    margin: 0 2rem 0 0;
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }
}
</style>
