import kotlin.random.Random

// One match has 12 cues. Keep each half balanced even if a player times out early.
private fun balanced(rng: Random): List<Int> {
    val values = mutableListOf<Int>()
    repeat(2) {
        var half: List<Int>
        do {
            half = listOf(0, 1, 2, 0, 1, 2).shuffled(rng)
        } while (half.zipWithNext().any { (a,b) -> a == b } || half.first() == values.lastOrNull())
        values.addAll(half)
    }
    return values
}

private fun block(rng: Random, first: Boolean): List<String> {
    val targets = balanced(rng)
    val order = balanced(rng)
    val shifts = if (first) setOf(6,8,11) else (0..11).shuffled(rng).take(5).toSet()
    return targets.mapIndexed { i, target ->
        val spot = order[i]
        val lanes = (0..2).filterNot { it == target }.shuffled(rng).toMutableList()
        lanes.add(spot,target)
        val shift = if (i in shifts) 1 else 0
        val shown = (target + 3 - shift) % 3
        check(lanes.toSet().size == 3 && lanes[spot] == (shown + shift) % 3)
        lanes.joinToString("") + shown + shift
    }
}

fun main() {
    val decks = (1..32).map { id ->
        val rng = Random(90210 + id)
        val cues = (0 until 20).flatMap { block(rng,it == 0) }
        check(cues.size == 240)
        for (window in cues.chunked(6)) {
            val answers = window.map { it.take(3).indexOf(('0'.code+(it[3].digitToInt()+it[4].digitToInt())%3).toChar()) }
            for(lane in 0..2) check(answers.count { it == lane } == 2)
        }
        cues.joinToString("")
    }
    check(decks.toSet().size == 32)
    println("const DUELS = [" + decks.joinToString(",\n") { "\"$it\"" } + "];")
}
