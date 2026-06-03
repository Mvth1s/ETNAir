<template>
  <footer class="site-footer">
    <div class="footer-grid">
      <div class="footer-brand">
        <div class="brand-badge">
          <img src="../assets/logo.png" alt="Logo" class="footer-logo-img" />
        </div>
        <div>
          <p class="brand-name">ETNAIR</p>
        </div>
      </div>

      <div class="footer-column">
        <h4>Découvrir</h4>
        <RouterLink to="/home">Accueil</RouterLink>
        <RouterLink to="/explore">Explorer</RouterLink>
        <RouterLink to="/favorites">Favoris</RouterLink>
      </div>

      <div class="footer-column">
        <h4>Hébergement</h4>
        <RouterLink to="/add-room">Devenir hôte</RouterLink>
        <RouterLink to="/profil">Profil</RouterLink>
      </div>

      <div class="footer-column">
        <h4>Assistance</h4>
        <a href="#">Centre d'aide</a>
        <a href="#">Confidentialité</a>
        <a href="#">Conditions</a>
      </div>
    </div>

    <div class="footer-bottom">
      <span>© {{ year }} ETNAIR</span>
      <span>Tous droits réservés</span>
    </div>
  </footer>
</template>

<script setup>
import { RouterLink } from 'vue-router'

const year = new Date().getFullYear()
</script>

<style scoped>
.site-footer {
  border-top: 1px solid #e5e7eb;
  background: #ffffff;
  color: #111827;
}

.footer-grid {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr 1fr;
  gap: 2rem;
}

.footer-brand {
  display: flex;
  gap: 0.85rem;
  align-items: flex-start;
}

.brand-badge {
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 0.8rem;
  background: #7c3aed;
  color: #ffffff;
  display: grid;
  place-items: center;
  font-size: 1.1rem;
  font-weight: 700;
  overflow: hidden;
  box-shadow: 0 4px 14px rgba(124, 58, 237, 0.2);
}

.footer-logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transform: scale(1.1);
}

.brand-name {
  font-size: 1rem;
  font-weight: 700;
  color: #111827;
}

.brand-tagline {
  font-size: 0.95rem;
  color: #6b7280;
  margin-top: 0.2rem;
}

.footer-column h4 {
  font-size: 0.95rem;
  margin-bottom: 0.75rem;
  color: #111827;
}

.footer-column a {
  display: block;
  margin-bottom: 0.55rem;
  color: #4b5563;
  text-decoration: none;
}

.footer-column a:hover {
  color: #7c3aed;
}

.footer-bottom {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem 1.25rem;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  border-top: 1px solid #f3f4f6;
  padding-top: 1rem;
  font-size: 0.9rem;
  color: #6b7280;
}

@media (max-width: 900px) {
  .footer-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .footer-grid {
    grid-template-columns: 1fr;
  }

  .footer-bottom {
    flex-direction: column;
  }
}
</style>
