<script setup lang="ts">
const currentYear = new Date().getFullYear();
</script>

<template>
  <footer class="footer">
    <div class="footerContainer">
      <div class="col">
        <h4>World</h4>
        <ul>
          <li><RouterLink to="/?category=Africa">Africa</RouterLink></li>
          <li><RouterLink to="/?category=Americas">Americas</RouterLink></li>
          <li><RouterLink to="/?category=Asia">Asia</RouterLink></li>
          <li><RouterLink to="/?category=Europe">Europe</RouterLink></li>
        </ul>
      </div>
      <div class="col">
        <h4>Opinion</h4>
        <ul>
          <li>
            <RouterLink to="/?category=Columnists">Columnists</RouterLink>
          </li>
          <li>
            <RouterLink to="/?category=Commentary">Commentary</RouterLink>
          </li>
          <li><RouterLink to="/?category=Letters">Letters</RouterLink></li>
        </ul>
      </div>
      <div class="col">
        <h4>Business</h4>
        <ul>
          <li><RouterLink to="/?category=Markets">Markets</RouterLink></li>
          <li><RouterLink to="/?category=Tech">Tech</RouterLink></li>
          <li><RouterLink to="/?category=Media">Media</RouterLink></li>
          <li><RouterLink to="/?category=Success">Success</RouterLink></li>
        </ul>
      </div>
      <div class="col">
        <h4>About CNN</h4>
        <ul>
          <li><RouterLink to="/about">Transparency & Standards</RouterLink></li>
          <li><RouterLink to="/careers">Careers</RouterLink></li>
          <li><RouterLink to="/terms">Terms of Use</RouterLink></li>
          <li><RouterLink to="/privacy">Privacy Policy</RouterLink></li>
          <li><RouterLink to="/subscribe">Newsletter Alerts</RouterLink></li>
        </ul>
      </div>
    </div>
    <div class="footerBottom">
      <p>
        &copy; {{ currentYear }}CNN News Network. All Rights Reserved.
      </p>
      <p>Powered by skillvon & phegon</p>
    </div>
  </footer>
</template>

<style scoped src="./Footer.css"></style>
