<template>
  <q-page class="q-pa-sm flex flex-center" style="max-width: 500px; margin: auto;">
    <!-- Diálogo para ingresar jugadores -->
    <q-dialog v-model="dialogJugadores" persistent>
      <q-card>
        <q-card-section>
          <div class="text-h6 text-center">¡Bienvenidos!</div>

          <div class="q-mb-md">
            <q-input
              autofocus
              v-model="nuevoJugador"
              label="Nombre del jugador"
              class="q-mb-sm"
              maxlength="15"
              @keydown.enter="agregarJugador"
              @focus="seleccionarTodo"
            />
            <q-btn
              label="Agregar jugador"
              color="primary"
              @click="agregarJugador"
              :disable="!nuevoJugador"
              class="q-mb-md"
            />
          </div>

          <div v-if="jugadores.length > 0" class="q-mb-md">
            <div class="text-subtitle2">Jugadores:</div>
            <q-list bordered separator>
              <q-item v-for="(jugador, index) in jugadores" :key="index">
                <q-item-section>
                  {{ jugador.nombre }}
                </q-item-section>
                <q-item-section side>
                  <q-btn
                    icon="delete"
                    color="negative"
                    flat
                    dense
                    @click="eliminarJugador(index)"
                  />
                </q-item-section>
              </q-item>
            </q-list>
          </div>

          <div class="row items-center q-mb-sm">
            <q-checkbox v-model="sorteoActivado" label="Sortear orden de jugadores" />
          </div>

          <div v-if="errorJugadores" class="text-negative q-mt-xs">{{ errorJugadores }}</div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn label="Comenzar" color="primary" @click="iniciarJuego" :disable="jugadores.length < 2"/>
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Juego principal -->
    <div v-if="juegoListo" class="full-width">
      <q-banner v-if="ganador" class="bg-green text-white q-mb-md">
        <div class="text-h6">¡{{ nombreGanador }} ha ganado!</div>
        <div>Código secreto: <b>{{ codigoSecreto }}</b></div>
        <div>Intentos: {{ historialFiltrado.length }}</div>
      </q-banner>

      <q-banner v-if="rendido" class="bg-red text-white q-mb-md">
        <div class="text-h6">¡Juego terminado!</div>
        <div>Código secreto: <b>{{ codigoSecreto }}</b></div>
      </q-banner>

      <div class="q-mb-md">
        <div class="text-h6 text-center">Turno de: {{ nombreTurno }}</div>
        <div class="text-caption text-center q-mb-xs">
          Intentos: {{ historialFiltrado.length }}
        </div>

        <q-input
          autofocus
          ref="inputIntento"
          v-model="intento"
          mask="####"
          maxlength="4"
          type="number"
          :label="`Intento de ${nombreTurno}`"
          @keydown.enter="hacerIntento"
          class="q-mb-sm"
          dense
          outlined
          :disable="!!ganador || rendido"
        />
        <div v-if="errorIntento" class="text-negative q-mt-xs">{{ errorIntento }}</div>
        <q-btn
          label="Intentar"
          color="primary"
          @click="hacerIntento"
          :disable="intento.length !== 4 || !!ganador || rendido"
          class="full-width q-mb-md"
        />
      </div>

      <div v-for="(item, idx) in [...historial].reverse()" :key="idx">
        <q-banner dense>
          {{ item.jugador }}:
          <b>{{ item.intento }}</b> |
          Correctos: <b>{{ item.correctos }}</b> |
          Desordenados: <b>{{ item.desordenados }}</b>
        </q-banner>
      </div>

      <!-- Podio -->
      <div v-if="ganador || rendido" class="q-mt-lg">
        <div class="text-h6 text-center q-mb-sm">Podio</div>
        <div v-for="(jugador, index) in podio" :key="index" class="q-mb-xs">
          <q-banner :class="index === 0 ? 'bg-amber-1' : index === 1 ? 'bg-blue-grey-1' : 'bg-brown-1'">
            <div class="row items-center">
              <div class="col-2 text-center">
                <q-icon
                  :name="index === 0 ? 'mdi-trophy' : index === 1 ? 'mdi-medal' : 'mdi-ribbon'"
                  :color="index === 0 ? 'amber' : index === 1 ? 'blue-grey' : 'brown'"
                  size="sm"
                />
                <div class="text-subtitle2">{{ index + 1 }}°</div>
              </div>
              <div class="col">
                <div class="text-weight-medium">{{ jugador.nombre }}</div>
                <div v-if="jugador.mejorIntento">
                  Mejor intento: {{ jugador.mejorIntento.intento }}
                  ({{ jugador.mejorIntento.correctos }}/{{ jugador.mejorIntento.desordenados }})
                </div>
              </div>
            </div>
          </q-banner>
        </div>
      </div>

      <!-- Botones de acción -->
      <div class="row q-gutter-sm q-mt-md">
        <q-btn
          label="Rendirse"
          color="negative"
          @click="rendirse"
          class="col"
          :disable="!!ganador || rendido"
        />
        <q-btn
          label="Reiniciar"
          color="grey"
          @click="reiniciarJuego"
          class="col"
        />
      </div>
    </div>

    <!-- Diálogo de rendición -->
    <q-dialog v-model="dialogRendirse" persistent>
      <q-card>
        <q-card-section>
          <div class="text-h6">¿Estás seguro de que quieres rendirte?</div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="primary" @click="dialogRendirse = false" />
          <q-btn flat label="Rendirse" color="negative" @click="confirmarRendirse" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue';

// Definición de modelos
interface Intento {
  jugador: string;
  intento: string;
  correctos: number;
  desordenados: number;
}

interface Jugador {
  id: number;
  nombre: string;
  historial: Intento[];
}

interface PodioItem {
  nombre: string;
  mejorIntento: Intento | null;
}

// Variables reactivas
const dialogJugadores = ref(true);
const nuevoJugador = ref('');
const jugadores = ref<Jugador[]>([]);
const sorteoActivado = ref(false);
const errorJugadores = ref('');
const codigoSecreto = ref('');
const intento = ref('');
const turno = ref(0);
const juegoListo = ref(false);
const dialogRendirse = ref(false);
const historial = ref<Intento[]>([]);
const ganador = ref<string | null>(null);
const inputIntento = ref<HTMLInputElement | null>(null);
const errorIntento = ref('');
const rendido = ref(false);
const podio = ref<PodioItem[]>([]);

// Computed properties
const nombreTurno = computed(() =>
  jugadores.value[turno.value]?.nombre || ''
);

const nombreGanador = computed(() =>
  ganador.value || ''
);

const historialFiltrado = computed(() =>
  historial.value.filter(item => item.jugador === nombreTurno.value)
);

// Generar código secreto aleatorio
function generarCodigoSecreto(): string {
  let codigo = '';
  for (let i = 0; i < 4; i++) {
    codigo += Math.floor(Math.random() * 9) + 1;
  }
  return codigo;
}

function seleccionarTodo(e: Event) {
  const input = e.target as HTMLInputElement;
  input.select();
}

function agregarJugador() {
  if (!nuevoJugador.value.trim()) return;

  jugadores.value.push({
    id: Date.now(),
    nombre: nuevoJugador.value.trim(),
    historial: []
  });

  nuevoJugador.value = '';
}

function eliminarJugador(index: number) {
  jugadores.value.splice(index, 1);
}

async function iniciarJuego() {
  if (jugadores.value.length < 2) {
    errorJugadores.value = 'Debe haber al menos 2 jugadores';
    return;
  }

  errorJugadores.value = '';

  // Sortear orden si está activado
  if (sorteoActivado.value) {
    jugadores.value = [...jugadores.value].sort(() => Math.random() - 0.5);
  }

  // Generar código secreto
  codigoSecreto.value = generarCodigoSecreto();

  // Reiniciar estado del juego
  turno.value = 0;
  historial.value = [];
  ganador.value = null;
  rendido.value = false;
  juegoListo.value = true;
  dialogJugadores.value = false
  await nextTick(() => {
    if (inputIntento.value) {
      inputIntento.value.focus();
    }
  });
}

function esCodigoValido(codigo: string): boolean {
  return /^[1-9]{4}$/.test(codigo);
}

async function hacerIntento() {
  if (ganador.value || rendido.value) return;

  if (!esCodigoValido(intento.value)) {
    errorIntento.value = 'El intento debe tener 4 dígitos del 1 al 9 (sin ceros).';
    return;
  }
  errorIntento.value = '';

  const jugadorActual = jugadores.value[turno.value];
  const intentoActual = intento.value;

  // Lógica para comparar
  let correctos = 0;
  let desordenados = 0;
  const usadoSecreto = [false, false, false, false];
  const usadoIntento = [false, false, false, false];

  // Primero, cuenta los correctos en posición
  for (let i = 0; i < 4; i++) {
    if (intentoActual[i] === codigoSecreto.value[i]) {
      correctos++;
      usadoSecreto[i] = true;
      usadoIntento[i] = true;
    }
  }

  // Luego, cuenta los correctos fuera de posición
  for (let i = 0; i < 4; i++) {
    if (!usadoIntento[i]) {
      for (let j = 0; j < 4; j++) {
        if (!usadoSecreto[j] && intentoActual[i] === codigoSecreto.value[j]) {
          desordenados++;
          usadoSecreto[j] = true;
          break;
        }
      }
    }
  }

  if (jugadorActual) {
    // Registrar intento
    const intentoObj: Intento = {
      jugador: jugadorActual.nombre,
      intento: intentoActual,
      correctos,
      desordenados
    };

    historial.value.push(intentoObj);
    jugadorActual.historial.push(intentoObj);

    // Verificar si ganó
    if (correctos === 4) {
      ganador.value = jugadorActual.nombre;
      calcularPodio();
      return;
    }
  }

  // Cambiar turno
  turno.value = (turno.value + 1) % jugadores.value.length;
  intento.value = '';

  await nextTick(() => {
    if (inputIntento.value) {
      inputIntento.value.focus();
    }
  });
}

function calcularPodio() {
  // Calcular mejor intento para cada jugador
  const jugadoresConMejorIntento: PodioItem[] = jugadores.value.map(jugador => {
    let mejorIntento: Intento | null = null;

    for (const intento of jugador.historial) {
      if (!mejorIntento) {
        mejorIntento = intento;
        continue;
      }

      // Primero comparar por correctos, luego por desordenados
      if (intento.correctos > mejorIntento.correctos) {
        mejorIntento = intento;
      } else if (
        intento.correctos === mejorIntento.correctos &&
        intento.desordenados > mejorIntento.desordenados
      ) {
        mejorIntento = intento;
      }
    }

    return {
      nombre: jugador.nombre,
      mejorIntento
    };
  });

  // Ordenar jugadores para el podio
  podio.value = [...jugadoresConMejorIntento].sort((a, b) => {
    // Si un jugador no tiene intentos, va al final
    if (!a.mejorIntento) return 1;
    if (!b.mejorIntento) return -1;

    // Primero por correctos (mayor primero)
    if (b.mejorIntento.correctos !== a.mejorIntento.correctos) {
      return b.mejorIntento.correctos - a.mejorIntento.correctos;
    }

    // Luego por desordenados (mayor primero)
    if (b.mejorIntento.desordenados !== a.mejorIntento.desordenados) {
      return b.mejorIntento.desordenados - a.mejorIntento.desordenados;
    }

    // Finalmente por orden de turno original
    return (
      jugadores.value.findIndex(j => j.nombre === a.nombre) -
      jugadores.value.findIndex(j => j.nombre === b.nombre)
    );
  });
}

function rendirse() {
  dialogRendirse.value = true;
}

function confirmarRendirse() {
  rendido.value = true;
  dialogRendirse.value = false;
  calcularPodio();
}

function reiniciarJuego() {
  dialogJugadores.value = true;
  juegoListo.value = false;
  ganador.value = null;
  rendido.value = false;
  historial.value = [];
  jugadores.value = [];
  podio.value = [];
  nuevoJugador.value = '';
}
</script>
