package com.example

import com.example.data.AiDifficulty
import com.example.data.FighterConfig
import com.example.data.KyorugiTechniqueCatalog
import com.example.data.RulesConfig
import org.junit.Assert.assertEquals
import org.junit.Test

class ExampleUnitTest {
  @Test
  fun rulesAndDifficultyDefaultsAreValid() {
    val rules = RulesConfig()
    assertEquals(60, rules.roundDurationSec)
    assertEquals(3, rules.totalRounds)
    assertEquals(12, rules.pointGapLimit)
    assertEquals(5, rules.maxGamJeomPerRound)
    assertEquals(5, AiDifficulty.entries.size)
    val fighter = FighterConfig(name = "LEE", country = "KOR", gender = "male")
    assertEquals("LEE", fighter.name)
    assertEquals("KOR", fighter.country)
    assertEquals(true, com.example.data.UserSettings().darkMode)
  }

  @Test
  fun techniqueCatalogCoversAllKyorugiStrikes() {
    assertEquals(7, KyorugiTechniqueCatalog.all.size)
    assertEquals("Dollyo Chagi", KyorugiTechniqueCatalog.findById("dollyo_chagi").koreanName)
    assertEquals("Straight Body Punch", KyorugiTechniqueCatalog.findById("jireugi").englishName)
  }
}
