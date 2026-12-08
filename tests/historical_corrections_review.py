#!/usr/bin/env python3
"""Review checks for the supported historia/familia factual corrections.

These assertions lock the strings that were changed and the strings that
must stay: chapel attribution, Juana's birth year, derived ages, Benancia's
1838 birth year, children's surnames, the Hall of Honor induction line,
and auction-dependent dates.
"""

from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
HISTORIA = (ROOT / "historia.html").read_text(encoding="utf-8")
FAMILIA = (ROOT / "familia.html").read_text(encoding="utf-8")


class SupportedCorrections(unittest.TestCase):
    def test_margarita_wedding_date_is_19_june_1858(self):
        self.assertIn(
            "would on the nineteenth of June, eighteen hundred and fifty-eight, marry José María Flores",
            HISTORIA,
        )
        self.assertIn(
            "He married Margarita on the nineteenth of June, eighteen hundred and fifty-eight. He was twenty-eight; she was about twenty-seven.",
            HISTORIA,
        )
        self.assertIn(
            "In the year eighteen hundred and fifty-eight, on the nineteenth of June,",
            HISTORIA,
        )
        self.assertIn("mil ochocientos cincuenta y ocho", HISTORIA)
        self.assertIn(
            "Second Convergence · Flores &amp; Stephenson · 19 June 1858",
            FAMILIA,
        )
        self.assertNotIn("c. 1860", FAMILIA)
        self.assertNotIn(
            "on a date the parish records of the Concordia chapel preserve but which the chronicler has not yet retrieved",
            HISTORIA,
        )

    def test_josefina_surname_on_historia(self):
        self.assertEqual(HISTORIA.count("Josefina Samaniego Siqueiros"), 4)
        self.assertEqual(HISTORIA.count("Josefina Samaniego de Flores"), 6)
        self.assertIn("grandmother Josefina Samaniego.", HISTORIA)
        self.assertEqual(HISTORIA.count("Flores-Samaniego"), 3)
        self.assertNotIn("Josefina Gómez Velarde", HISTORIA)
        self.assertIn(
            "her mother was Guadalupe Siqueiros, sister of Jesusita Siqueiros de Hart.",
            HISTORIA,
        )

    def test_benancia_death_and_marriage_keep_1838(self):
        self.assertEqual(HISTORIA.count("Benancia (1838 – 1918)"), 2)
        self.assertNotIn("Benancia (1838 – 1898)", HISTORIA)
        self.assertIn(
            "In the year eighteen hundred and sixty-five, on the sixteenth of August, <em>Benancia Stephenson",
            HISTORIA,
        )
        self.assertIn("aged twenty-five", HISTORIA)
        self.assertNotIn("eighteen hundred and sixty-three", HISTORIA)

    def test_albert_french_death_year_keeps_birth_approximation(self):
        self.assertEqual(HISTORIA.count("(c. 1820 – 1877)"), 2)
        self.assertNotIn("(c. 1820 – 1880s)", HISTORIA)
        self.assertIn("He died in eighteen hundred and seventy-seven.", HISTORIA)
        self.assertIn("approximately Hugh", HISTORIA)


class HeldText(unittest.TestCase):
    def test_chapel_attribution_unchanged(self):
        self.assertIn("the chapel her family had built two years before", HISTORIA)
        self.assertIn(
            "She commissioned the chapel of San José de Concordia el Alto in eighteen hundred and fifty-four.",
            HISTORIA,
        )
        self.assertIn("The chapel Juana had built.", HISTORIA)
        self.assertNotIn("Hugh had built for Juana", HISTORIA)
        self.assertNotIn("husband had built for her", HISTORIA)
        self.assertIn(
            "Built the first Catholic church on the east bank of the Río Grande",
            FAMILIA,
        )
        self.assertIn(
            "Juana María Ascárate brought the land, the name, and built the chapel.",
            FAMILIA,
        )

    def test_juana_dates_and_gravestone_quote(self):
        self.assertIn("born February 8, 1809; died February 6, 1856", HISTORIA)
        self.assertIn("8 Feb 1809 — 6 Feb 1856", FAMILIA)
        self.assertIn(
            "DOÑA JUANA MARÍA ASCÁRATE DE STEPHENSON, NACIDA EL PASO DEL NORTE 1809, FALLECIDA CONCORDIA 6 DE FEBRERO 1856.",
            HISTORIA,
        )
        self.assertNotIn("public record gives eighteen hundred", HISTORIA)

    def test_scene_ages_and_derived_years_unchanged(self):
        self.assertIn("He was twenty-eight; she was about twenty-seven.", HISTORIA)
        self.assertIn("Margarita Stephenson — aged about twenty-seven", HISTORIA)
        self.assertIn("José María Flores — aged twenty-eight", HISTORIA)
        self.assertIn("Margarita is twenty-four. José María is twenty-eight.", HISTORIA)
        self.assertIn("from the second year of the marriage forward", HISTORIA)
        self.assertNotIn("the second year of Margarita and José María", HISTORIA)
        self.assertIn("French would be, four years later,", HISTORIA)
        self.assertIn(
            "On October 3, 1888, at the church of San Fernando, <em>José Jesús Flores Stephenson married Josefina Samaniego Siqueiros, daughter",
            HISTORIA,
        )
        self.assertNotIn("aged thirty-three, married Josefina Samaniego Siqueiros", HISTORIA)
        self.assertNotIn("Josefina Samaniego Siqueiros, aged twenty", HISTORIA)

    def test_child_surnames_and_cousinship_unchanged(self):
        self.assertIn("María del Carmen Flores Gómez", HISTORIA)
        self.assertIn("José Jesús Flores Gómez Jr.", HISTORIA)
        self.assertIn("Carlos Flores Gómez", HISTORIA)
        self.assertNotIn("Flores Samaniego", HISTORIA)
        self.assertIn("María Manuela Gómez Velarde", HISTORIA)
        self.assertIn("Gómez Velarde family of Chihuahua", HISTORIA)
        self.assertIn("Josefa <em>Samaniego Siqueiros</em>", FAMILIA)
        self.assertIn("1863 — 1951", FAMILIA)
        self.assertIn("María Manuela <em>Gómez Velarde</em>", FAMILIA)

    def test_hall_of_honor_line_and_auction_wording(self):
        induction = (
            "Vicente Gabriel Flores is a great-great-great-grandson of Hugh Stephenson "
            "and Juana María Ascárate de Stephenson. Juana María was inducted into the "
            "El Paso County Historical Society's Hall of Honor in 1994."
        )
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        historia = HISTORIA
        self.assertIn(induction, FAMILIA)
        self.assertIn(induction.replace("'", "’"), index)
        self.assertIn("From the family chart of Alfredo C. Flores.", FAMILIA)
        self.assertIn("From the family chart of Alfredo C. Flores.", index)
        self.assertNotIn("who nominated and successfully inscribed", FAMILIA)
        self.assertNotIn("who nominated and successfully inscribed", index)
        self.assertNotIn("who nominated and successfully inscribed", historia)
        self.assertNotIn("The Hall of Honor nominator", historia)
        self.assertNotIn("Las Nominaciones al Salón del Honor", historia)
        self.assertIn(
            "on a date in the late summer or early autumn the chronicler has not yet retrieved",
            HISTORIA,
        )
        self.assertIn("federal auction in 1867", FAMILIA)
        self.assertIn("federal marshal's sale in 1867", FAMILIA)
        self.assertIn("around 1860", FAMILIA)

    def test_other_1860s_records_not_rewritten(self):
        self.assertIn("mil ochocientos sesenta y uno", HISTORIA)
        self.assertIn("mil ochocientos sesenta y siete", HISTORIA)
        self.assertIn("born on December 24, 1861, in Juárez (Paso del Norte)", HISTORIA)
        self.assertNotIn("born at Concordia in eighteen hundred and sixty-two", HISTORIA)
        self.assertIn(
            "birth of José Jesús at Concordia in eighteen hundred and sixty-two",
            HISTORIA,
        )

    def test_chronicle_record_filenames_stay(self):
        for name in (
            "san-antonio-1731.html",
            "alamo.html",
            "el-paso.html",
            "texas-to-the-stars.html",
        ):
            self.assertTrue((ROOT / name).is_file(), name)


class ApprovedRecordCorrections(unittest.TestCase):
    def test_certificate_and_register_facts(self):
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("December 24, 1861", HISTORIA)
        self.assertIn("1518 Montana Street", HISTORIA)
        self.assertIn("September 13, 1939", HISTORIA)
        self.assertIn("at the age of seventy-seven", HISTORIA)
        self.assertIn("October 3, 1888", HISTORIA)
        self.assertIn("24 Dec 1861 — 12 Sep 1939", FAMILIA)
        self.assertIn("1861 — 1939", index)
        self.assertIn("Ciudad Juárez (Paso del Norte)", HISTORIA)
        self.assertIn("March 17, 1988", HISTORIA)
        self.assertIn("at the age of ten", index)
        self.assertIn("at thirteen", index)
        self.assertNotIn("stepfather", HISTORIA)
        self.assertIn("current husband", HISTORIA)
        self.assertIn("He is ten years old.", HISTORIA)
        self.assertIn("ten-year-old son", index)
        self.assertIn("A ten-year-old looked back", FAMILIA)
        self.assertIn("1831 — 1914", FAMILIA)
        self.assertIn("Born in El Paso in 1831", HISTORIA)
        self.assertIn("at the age of eighty-three", HISTORIA)
        self.assertNotIn("Born in San Antonio in the year of the Texas Revolution", HISTORIA)
        self.assertIn("María Luisa <em>Peres</em>", FAMILIA)


if __name__ == "__main__":
    unittest.main()
