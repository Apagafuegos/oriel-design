package com.oriel.consumer

import androidx.compose.ui.graphics.Color
import com.oriel.design.OrielTokens
import org.junit.Assert.assertEquals
import org.junit.Test

class ConsumerTest {
    @Test
    fun readsThePrimaryAction() {
        assertEquals(Color(0xFF1E4258), OrielTokens.light.actionPrimaryBg)
        assertEquals(Color(0xFFA9D0E3), OrielTokens.dark.actionPrimaryBg)
    }
}
