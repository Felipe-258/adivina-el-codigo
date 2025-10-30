<template>
  <q-page class="q-pa-sm flex flex-center" style="max-width: 400px; margin: auto;">
    <!-- Diálogo para ingresar nombres -->
    <q-dialog v-model="dialogNombres" persistent>
      <q-card>
        <q-card-section>
          <div class="text-h6 text-center" style="min-width: 250px; margin: auto;">¡Bienvenidos!</div>
          <q-select
            v-model="modoFacil"
            :options="['Normal', 'Fácil']"
            label="Modo de juego"
            class="q-mb-sm"
          />
          <q-input
            autofocus
            v-model="nombreJugador1"
            label="Nombre Jugador 1"
            class="q-mb-sm"
            maxlength="15"
            @focus="seleccionarTodo"/>
          <q-input
            v-model="nombreJugador2"
            label="Nombre Jugador 2"
            maxlength="15"
            @focus="seleccionarTodo"/>
          <div v-if="errorNombres" class="text-negative q-mt-xs">{{ errorNombres }}</div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn label="Comenzar" color="primary" @click="guardarNombres" :disable="!nombreJugador1 || !nombreJugador2"/>
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Diálogo para que el Jugador 1 ingrese su número -->
    <q-dialog v-model="dialogJugador1" persistent>
      <q-card>
        <q-card-section>
          <div class="text-h6">{{ nombreJugador1 }}: Ingresa tu número secreto</div>
          <q-input v-model="codigoJugador1" type="number" mask="####" maxlength="4" autofocus @keydown.enter="guardarCodigo(1)"/>
          <div v-if="errorCodigo" class="text-negative q-mt-xs">{{ errorCodigo }}</div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn label="OK" color="primary" @click="guardarCodigo(1)" :disable="codigoJugador1.length !== 4"/>
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Diálogo para que el Jugador 2 ingrese su número -->
    <q-dialog v-model="dialogJugador2" persistent>
      <q-card>
        <q-card-section>
          <div class="text-h6">{{ nombreJugador2 }}: Ingresa tu número secreto</div>
          <q-input v-model="codigoJugador2" type="number" mask="####" maxlength="4" autofocus @keydown.enter="guardarCodigo(2)" />
          <div v-if="errorCodigo" class="text-negative q-mt-xs">{{ errorCodigo }}</div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn label="OK" color="primary" @click="guardarCodigo(2)" :disable="codigoJugador2.length !== 4"/>
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Juego principal -->
    <div v-if="juegoListo" class="full-width">
      <q-banner v-if="ganador" class="bg-green text-white q-mt-md">
        ¡{{ nombreGanador }} ha adivinado el número!
        <br>
        Su código era: <b>{{ codigoPerdedor }}</b>
      </q-banner>
      <div class="q-mb-md">
        <div class="text-h6 text-center">Turno de: {{ nombreTurno }}</div>
        <div class="text-caption text-center q-mb-xs">
          Intentos: {{ historialFiltrado.length }}
        </div>
        <div v-if="modoFacil === 'Fácil' && historialFiltrado.length" class="q-mt-sm">
          <div class="text-caption">Ayuda:</div>
          <div class="column">
            <div class="q-mb-xs">
              <b>No pueden ser:</b>
              <span v-for="(nums, idx) in numerosNoPosibles" :key="idx">
                Pos{{ idx+1 }}: [{{ nums.join(', ') || '-' }}]
              </span>
            </div>
            <div class="q-mb-xs">
              <b>En su posición:</b> {{ numerosEnPosicion.map((n, i) => n ? n : '_').join(' ') }}
            </div>
            <div>
              <b>Deben estar:</b> {{ numerosEnCodigo.join(', ') || '-' }}
            </div>
          </div>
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
        />
        <div v-if="errorIntento" class="text-negative q-mt-xs">{{ errorIntento }}</div>
        <q-btn
          label="Intentar"
          color="primary"
          @click="hacerIntento"
          :disable="intento.length !== 4"
          class="full-width"
        />
      </div>
      <div v-for="(item, idx) in [...historialFiltrado].reverse()" :key="idx" class="q-mb-xs">
        <q-banner>
          Intento: <b>{{ item.intento }}</b> |
          Correctos en posición: <b>{{ item.correctos }}</b> |
          Correctos fuera de posición: <b>{{ item.desordenados }}</b>
        </q-banner>
      </div>
      <!-- Botones de acción -->
        <div class="row q-gutter-sm q-mt-xl">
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
      <!-- Mensaje de rendición -->
      <q-banner v-if="rendido" class="bg-red text-white q-mt-md">
        {{ nombreTurno }} se ha rendido.
        <br>
        El código de {{ nombreJugador1 }} era: <b>{{ codigoJugador1 }}</b>
        <br>
        El código de {{ nombreJugador2 }} era: <b>{{ codigoJugador2 }}</b>
      </q-banner>
    </div>
    <q-dialog v-model="dialogRendirse" persistent>
      <q-card>
        <q-card-section>
          <div class="text-h6">¿Estás seguro de que quieres rendirte?</div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="primary" @click="cancelarRendirse" />
          <q-btn flat label="Rendirse" color="negative" @click="confirmarRendirse" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue';

const dialogNombres = ref(true)
const dialogJugador1 = ref(false)
const dialogJugador2 = ref(false)
const nombreJugador1 = ref('Jugador 1')
const nombreJugador2 = ref('Jugador 2')
const modoFacil = ref('Normal')
const errorNombres = ref('')
const codigoJugador1 = ref('')
const codigoJugador2 = ref('')
const intento = ref('')
const turno = ref(1)
const juegoListo = ref(false)
const dialogRendirse = ref(false)
const historial = ref<{jugador: number, intento: string, correctos: number, desordenados: number}[]>([])
const ganador = ref<number | null>(null)
const inputIntento = ref()
const errorCodigo = ref('')
const errorIntento = ref('')
const rendido = ref(false)
// Computed para mostrar el nombre del turno y del ganador
const nombreTurno = computed(() => turno.value === 1 ? nombreJugador1.value : nombreJugador2.value)
const nombreGanador = computed(() => ganador.value === 1 ? nombreJugador1.value : nombreJugador2.value)
/* const nombrePerdedor = computed(() => ganador.value === 1 ? nombreJugador2.value : nombreJugador1.value) */
const codigoPerdedor = computed(() => ganador.value === 1 ? codigoJugador1.value : codigoJugador2.value)
/* const juegoTerminado = computed(() => ganador.value !== null || rendido.value) */
// Solo muestra los intentos del jugador actual
const historialFiltrado = computed(() =>
  historial.value.filter(item => item.jugador === turno.value)
)

function esCodigoValido(codigo: string) {
  return /^[1-9]{4}$/.test(codigo)
}

function seleccionarTodo(e: Event) {
  const input = e.target as HTMLInputElement
  input.select()
}

function guardarNombres() {
  if (!nombreJugador1.value.trim() || !nombreJugador2.value.trim()) {
    errorNombres.value = 'Ambos nombres son obligatorios.'
    return
  }
  errorNombres.value = ''
  dialogNombres.value = false
  dialogJugador1.value = true
}

async function guardarCodigo(jugador: number) {
  if (jugador === 1) {
    if (!esCodigoValido(codigoJugador1.value)) {
      errorCodigo.value = 'El código debe tener 4 dígitos del 1 al 9 (sin ceros).'
      return
    }
    errorCodigo.value = ''
    dialogJugador1.value = false
    dialogJugador2.value = true
  } else {
    if (!esCodigoValido(codigoJugador2.value)) {
      errorCodigo.value = 'El código debe tener 4 dígitos del 1 al 9 (sin ceros).'
      return
    }
    errorCodigo.value = ''
    dialogJugador2.value = false
    juegoListo.value = true
    await nextTick(() => {
      inputIntento.value?.focus()
    })
  }
}

async function hacerIntento() {
  if (ganador.value) return

  if (!esCodigoValido(intento.value)) {
    errorIntento.value = 'El intento debe tener 4 dígitos del 1 al 9 (sin ceros).'
    return
  }
  errorIntento.value = ''

  const codigoSecreto = turno.value === 1 ? codigoJugador2.value : codigoJugador1.value
  const intentoActual = intento.value

  // Lógica para comparar
  let correctos = 0
  let desordenados = 0
  const usadoSecreto = [false, false, false, false]
  const usadoIntento = [false, false, false, false]

  // Primero, cuenta los correctos en posición
  for (let i = 0; i < 4; i++) {
    if (intentoActual[i] === codigoSecreto[i]) {
      correctos++
      usadoSecreto[i] = true
      usadoIntento[i] = true
    }
  }
  // Luego, cuenta los correctos fuera de posición
  for (let i = 0; i < 4; i++) {
    if (!usadoIntento[i]) {
      for (let j = 0; j < 4; j++) {
        if (!usadoSecreto[j] && intentoActual[i] === codigoSecreto[j]) {
          desordenados++
          usadoSecreto[j] = true
          break
        }
      }
    }
  }

  historial.value.push({
    jugador: turno.value,
    intento: intentoActual,
    correctos,
    desordenados
  })

  if (correctos === 4) {
    ganador.value = turno.value
    intento.value = ''
    return
  }

  // Cambia de turno
  turno.value = turno.value === 1 ? 2 : 1
  intento.value = ''
  await nextTick(() => {
    inputIntento.value?.focus()
  })
}
// Computed: Números que no pueden estar en cada posición
const numerosNoPosibles = computed(() => {
  const resultado: string[][] = [[], [], [], []];
  const codigoSecreto = turno.value === 1 ? codigoJugador2.value : codigoJugador1.value;

  for (let pos = 0; pos < 4; pos++) {
    const numerosProbados = new Set<string>();

    // Recolectar todos los números probados en esta posición
    historialFiltrado.value.forEach(intento => {
      const num = intento.intento[pos];
      numerosProbados.add(num || '');
    });

    // Verificar cada número probado
    numerosProbados.forEach(num => {
      // Condiciones para descartar:
      // 1. Número no está en el código secreto
      // 2. Número está en el código pero no en esta posición
      if (!codigoSecreto.includes(num) ||
          (codigoSecreto.includes(num) && codigoSecreto[pos] !== num)) {
        resultado[pos]?.push(num);
      }
    });
  }

  return resultado;
});

// Computed: Números confirmados en posición correcta
const numerosEnPosicion = computed(() => {
  const arr = ['', '', '', ''];
  const codigoSecreto = turno.value === 1 ? codigoJugador2.value : codigoJugador1.value;

  // Buscar intentos donde haya habido aciertos en posición
  historialFiltrado.value.forEach(item => {
    for (let i = 0; i < 4; i++) {
      // Solo considerar si es un acierto exacto
      if (item.intento[i] === codigoSecreto[i]) {
        arr[i] = item.intento[i] || '';
      }
    }
  });

  return arr;
});

const numerosEnCodigo = computed(() => {
  const enCodigo = new Set<string>();
  const codigoSecreto = turno.value === 1 ? codigoJugador2.value : codigoJugador1.value;

  historialFiltrado.value.forEach(item => {
    // Sumar aciertos en posición y fuera de posición
    const aciertosTotales = item.correctos + item.desordenados;
    const numerosUsados = new Set(item.intento.split(''));

    // Si hay aciertos, los números usados están en el código
    if (aciertosTotales > 0) {
      numerosUsados.forEach(num => {
        if (codigoSecreto.includes(num)) {
          enCodigo.add(num);
        }
      });
    }
  });

  // Filtrar números que ya están en posición correcta
  return Array.from(enCodigo).filter(num =>
    !numerosEnPosicion.value.includes(num)
  );
});

function rendirse() {
  dialogRendirse.value = true;
}
function confirmarRendirse() {
  rendido.value = true;
  dialogRendirse.value = false;
}
function cancelarRendirse() {
  dialogRendirse.value = false;
}
// Función para reiniciar el juego
function reiniciarJuego() {
  // Resetear todas las variables de estado
  dialogNombres.value = true;
  juegoListo.value = false;
  ganador.value = null;
  rendido.value = false;
  historial.value = [];
  turno.value = 1;
  intento.value = '';
  codigoJugador1.value = '';
  codigoJugador2.value = '';
  errorCodigo.value = '';
  errorIntento.value = '';
}
</script>
