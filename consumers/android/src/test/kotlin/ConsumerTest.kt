package com.pk.consumer

import androidx.compose.ui.graphics.Color
import com.pk.design.PkTokens
import org.junit.Assert.assertEquals
import org.junit.Test

class ConsumerTest {
    @Test
    fun readsThePrimaryAction() {
        assertEquals(Color(0xFF15803D), PkTokens.light.actionPrimaryBg)
        assertEquals(Color(0xFF22C55E), PkTokens.dark.actionPrimaryBg)
    }
}
