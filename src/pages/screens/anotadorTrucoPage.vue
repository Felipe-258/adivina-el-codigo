<template>
  <q-page class="bg-gradient">
    <!-- Pantalla de selección de puntos -->
    <div v-if="!gameStarted" class="setup-screen fade-in">
      <div class="text-center q-pa-md">
        <h1 class="text-gold">
          <q-icon name="casino" size="md" />
          Anotador de Truco
        </h1>

        <div class="q-mt-xl">
          <div class="text-h5 text-gold q-mb-lg">
            <q-icon name="settings" />
            Selecciona los puntos
          </div>

          <div class="points-selector">
            <q-btn
              v-for="points in [15, 30]"
              :key="points"
              :class="{ active: maxPoints === points }"
              @click="startGame(points)"
              :label="`${points} Puntos`"
              class="point-option"
              unelevated
            />
          </div>
        </div>

        <div class="instructions q-mt-lg">
          <h3 class="text-gold">
            <q-icon name="help" />
            ¿Cómo funciona?
          </h3>
          <ul>
            <li>La mitad de los puntos separa <strong>buenas</strong> de <strong>malas</strong></li>
            <li>Equipo en <span class="text-positive">verde</span> está en las <strong>buenas</strong></li>
            <li>Equipo en <span class="text-negative">rojo</span> está en las <strong>malas</strong></li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Pantalla principal del juego -->
    <div v-else class="game-screen fade-in">
      <div class="score-container">
        <!-- Equipo Nosotros -->
        <q-card class="team-card" :class="{ winner: usStatus === 'winner' }">
          <q-card-section class="q-py-xs">
            <h2 class="team-title text-center">
              <q-icon name="people" />
              Nosotros
            </h2>

            <div class="total-score text-center" :class="usScoreClass">
              {{ scoreUs }}
            </div>

            <div class="status text-center" :class="usStatusClass">
              {{ usStatusText }}
            </div>

            <div class="controls flex justify-center q-gutter-sm q-mt-md q-pb-xs">
              <q-btn
                round
                color="negative"
                icon="remove"
                size="lg"
                @click="decrement('us')"
                :disable="scoreUs === 0"
              />
              <q-btn
                round
                color="positive"
                icon="add"
                size="lg"
                @click="increment('us')"
                :disable="scoreUs >= maxPoints"
              />
            </div>
          </q-card-section>
        </q-card>

        <!-- Equipo Ellos -->
        <q-card class="team-card q-mt-md" :class="{ winner: themStatus === 'winner' }">
          <q-card-section class="q-py-xs">
            <h2 class="team-title text-center">
              <q-icon name="people_outline" />
              Ellos
            </h2>

            <div class="total-score text-center" :class="themScoreClass">
              {{ scoreThem }}
            </div>

            <div class="status text-center" :class="themStatusClass">
              {{ themStatusText }}
            </div>

            <div class="controls flex justify-center q-gutter-sm q-mt-md q-mb-xs">
              <q-btn
                round
                color="negative"
                icon="remove"
                size="lg"
                @click="decrement('them')"
                :disable="scoreThem === 0"
              />
              <q-btn
                round
                color="positive"
                icon="add"
                size="lg"
                @click="increment('them')"
                :disable="scoreThem >= maxPoints"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="reset-container text-center q-mt-lg">
        <q-btn
          color="primary"
          icon="restart_alt"
          label="Reiniciar Partida"
          @click="reset"
          class="reset-btn"
        />

        <div class="change-points q-mt-sm" @click="gameStarted = false">
          <q-icon name="settings" />
          Cambiar puntos
        </div>
      </div>

      <div class="instructions q-mt-lg">
        <h3 class="text-gold">
          <q-icon name="gamepad" />
          Controles
        </h3>
        <ul>
          <li>Toque <q-icon name="add" color="positive" /> para sumar un punto</li>
          <li>Toque <q-icon name="remove" color="negative" /> para restar un punto</li>
          <li>Cuando un equipo gana, se resalta en dorado</li>
        </ul>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

// Estado del juego
const gameStarted = ref(false);
const maxPoints = ref(15);
const scoreUs = ref(0);
const scoreThem = ref(0);

// Computadas
const limit = computed(() => Math.ceil(maxPoints.value / 2));

const usStatus = computed(() => {
  if (scoreUs.value === maxPoints.value) return 'winner';
  if (scoreUs.value >= limit.value) return 'good';
  return 'bad';
});

const themStatus = computed(() => {
  if (scoreThem.value === maxPoints.value) return 'winner';
  if (scoreThem.value >= limit.value) return 'good';
  return 'bad';
});

const usStatusText = computed(() => {
  switch (usStatus.value) {
    case 'winner': return '¡GANARON!';
    case 'good': return '¡En las Buenas!';
    default: return 'En las Malas';
  }
});

const themStatusText = computed(() => {
  switch (themStatus.value) {
    case 'winner': return '¡GANARON!';
    case 'good': return '¡En las Buenas!';
    default: return 'En las Malas';
  }
});

const usScoreClass = computed(() => ({
  'text-positive': usStatus.value === 'good' || usStatus.value === 'winner',
  'text-negative': usStatus.value === 'bad'
}));

const themScoreClass = computed(() => ({
  'text-positive': themStatus.value === 'good' || themStatus.value === 'winner',
  'text-negative': themStatus.value === 'bad'
}));

const usStatusClass = computed(() => ({
  'bg-positive-1 text-positive': usStatus.value === 'good',
  'bg-negative-1 text-negative': usStatus.value === 'bad',
  'bg-amber-1 text-amber': usStatus.value === 'winner'
}));

const themStatusClass = computed(() => ({
  'bg-positive-1 text-positive': themStatus.value === 'good',
  'bg-negative-1 text-negative': themStatus.value === 'bad',
  'bg-amber-1 text-amber': themStatus.value === 'winner'
}));

// Métodos
function startGame(points: number) {
  maxPoints.value = points;
  gameStarted.value = true;
  reset();
}

function increment(team: 'us' | 'them') {
  if (team === 'us' && scoreUs.value < maxPoints.value) {
    scoreUs.value++;
  } else if (team === 'them' && scoreThem.value < maxPoints.value) {
    scoreThem.value++;
  }
}

function decrement(team: 'us' | 'them') {
  if (team === 'us' && scoreUs.value > 0) {
    scoreUs.value--;
  } else if (team === 'them' && scoreThem.value > 0) {
    scoreThem.value--;
  }
}

function reset() {
  scoreUs.value = 0;
  scoreThem.value = 0;
}
</script>

<style lang="scss" scoped>
.bg-gradient {
  background: linear-gradient(135deg, #525618, #452b02, #272a0a);
  min-height: 100vh;
}

.text-gold {
  color: #FFD700;
  font-size: xx-large;
}

.setup-screen, .game-screen {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}

.points-selector {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin: 0 auto;
  max-width: 300px;
}

.point-option {
  padding: 15px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 15px;
  font-size: 1.3rem;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  color: white;

  &.active {
    background: #FFD700;
    color: #1a2a6c;
    font-weight: bold;
    border: 2px solid #fff;
    box-shadow: 0 0 15px rgba(255, 215, 0, 0.7);
  }
}

.team-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);

  &.winner {
    border: 2px solid #FFD700;
    box-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
  }
}

.team-title {
  font-size: 1.6rem;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #e1dbdb;
}

.total-score {
  font-size: 4rem;
  font-weight: bold;
  margin: 1px 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.status {
  font-size: 1.4rem;
  font-weight: bold;
  padding: 8px 15px;
  border-radius: 10px;
  display: inline-block;
}

.reset-btn {
  font-size: 1.1rem;
  padding: 10px 25px;
}

.change-points {
  color: #FFD700;
  text-decoration: underline;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 8px;
}

.instructions {
  margin-top: 30px;
  padding: 15px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 15px;
  font-size: 1rem;
  line-height: 1.6;

  h3 {
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  ul {
    padding-left: 20px;
  }

  li {
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 5px;
  }
}

.fade-in {
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 600px) {
  .setup-screen, .game-screen {
    padding: 15px;
  }

  .team-title {
    font-size: 1.4rem;
  }

  .total-score {
    font-size: 3.5rem;
  }

  .status {
    font-size: 1.2rem;
  }
}
</style>
<style lang="scss" scoped>
/* Estilos existentes... */

/* Prevenir zoom en iOS */
@supports (-webkit-touch-callout: none) {
  /* iOS específico */
  body {
    touch-action: manipulation;
    -webkit-text-size-adjust: 100%;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }

  /* Para los botones de incremento/decremento */
  .controls button {
    touch-action: manipulation;
  }
}

/* Estilo adicional para los botones */
.q-btn--round {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

/* Mejorar la respuesta táctil */
.q-btn {
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
}
</style>

