<template>
  <footer class="site-footer">
    <div class="footer-grid">
      <div class="footer-brand">
        <div class="brand-badge">
          <img src="../assets/favicon.png" alt="Logo" class="footer-logo-img" />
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
  padding: 2.5rem 1.5rem;
  display: grid;
  grid-template-columns: 1.2fr 1fr 1fr 1fr;
  gap: 1.5rem;
}

.footer-brand {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.brand-badge {
  width: 1.8rem;
  height: 1.8rem;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.footer-logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.brand-name {
  font-size: 0.95rem;
  font-weight: 800;
  color: #111827;
  letter-spacing: -0.01em;
}

.brand-tagline {
  display: none;
}

.footer-column {
  display: flex;
  flex-direction: column;
}

.footer-column h4 {
  font-size: 0.85rem;
  font-weight: 700;
  margin-bottom: 0.75rem;
  color: #111827;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.footer-column a {
  display: block;
  margin-bottom: 0.45rem;
  color: #6b7280;
  text-decoration: none;
  font-size: 0.88rem;
  transition: color 0.2s ease;
}

.footer-column a:hover {
  color: #7c3aed;
}

.footer-bottom {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #f3f4f6;
  font-size: 0.88rem;
  color: #9ca3af;
}

/* ─── RESPONSIVE ─────────────────────────────────────────────────────────── */
@media (max-width: 1024px) {
  .footer-grid {
    grid-template-columns: 1.5fr 1fr 1fr;
    gap: 3rem 2rem;
  }
}

@media (max-width: 768px) {
  .footer-grid {
    grid-template-columns: 1fr 1fr;
    gap: 2.5rem 1.5rem;
    padding: 3rem 1.5rem;
  }

  .footer-brand {
    grid-column: span 2;
    margin-bottom: 1rem;
    border-bottom: 1px solid #f3f4f6;
    padding-bottom: 2rem;
  }
}

@media (max-width: 480px) {
  .footer-grid {
    grid-template-columns: 1fr;
    text-align: center;
    gap: 2rem;
  }

  .footer-brand {
    grid-column: span 1;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
  }

  .footer-column {
    align-items: center;
  }

  .footer-bottom {
    flex-direction: column;
    gap: 0.75rem;
    text-align: center;
    padding: 2rem 1.5rem;
  }
}
</style>
