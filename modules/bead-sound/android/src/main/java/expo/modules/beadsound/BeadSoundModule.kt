package expo.modules.beadsound

import android.content.Context
import android.media.AudioAttributes
import android.media.SoundPool
import android.os.SystemClock
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

// The bead sounds on Android. SoundPool is what games use for such short sounds: they lie
// decoded in memory, every tap starts one at once, and several may ring together. The usual
// player (expo-audio) is made for songs: it has to stop and go back between two taps, and
// taps were lost.
private const val STREAMS = 12 // how many may ring together
private const val LATE_MS = 700L // a tap that came while the sound was loading is still heard

class BeadSoundModule : Module() {
  private val lock = Any()
  private var pool: SoundPool? = null
  private val ids = HashMap<String, Int>() // file -> its number in the pool
  private val ready = HashSet<Int>()
  private val wanted = HashMap<Int, Pair<Float, Long>>()

  override fun definition() = ModuleDefinition {
    Name("BeadSound")

    // True if the sound is, or will be in a moment, in memory.
    Function("load") { file: String -> synchronized(lock) { idOf(file) != 0 } }

    // False only if this sound cannot be played here at all.
    Function("play") { file: String, volume: Double ->
      synchronized(lock) {
        val id = idOf(file)
        val level = volume.toFloat().coerceIn(0f, 1f)
        when {
          id == 0 -> false
          ready.contains(id) -> (pool?.play(id, level, level, 1, 0, 1f) ?: 0) != 0
          else -> {
            wanted[id] = Pair(level, SystemClock.elapsedRealtime())
            true
          }
        }
      }
    }

    OnDestroy {
      synchronized(lock) {
        pool?.release()
        pool = null
        ids.clear()
        ready.clear()
        wanted.clear()
      }
    }
  }

  private fun open(): SoundPool = pool ?: SoundPool.Builder()
    .setMaxStreams(STREAMS)
    .setAudioAttributes(
      AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA) // follows the media volume, as before
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()
    )
    .build()
    .also { made ->
      made.setOnLoadCompleteListener { p, id, status ->
        synchronized(lock) {
          val late = wanted.remove(id)
          if (status == 0) {
            ready.add(id)
            if (late != null && SystemClock.elapsedRealtime() - late.second < LATE_MS) {
              p.play(id, late.first, late.first, 1, 0, 1f)
            }
          }
        }
      }
      pool = made
    }

  // In the finished app a sound is a raw resource, known by its name.
  private fun idOf(file: String): Int {
    ids[file]?.let { return it }
    val context: Context = appContext.reactContext ?: return 0
    val res = context.resources.getIdentifier(file, "raw", context.packageName)
    val id = when {
      res != 0 -> open().load(context, res, 1)
      file.startsWith("file://") -> open().load(file.removePrefix("file://"), 1)
      else -> 0
    }
    ids[file] = id
    return id
  }
}
