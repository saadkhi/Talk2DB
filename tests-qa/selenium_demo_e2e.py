"""Browser-level regression tests for Talk2DB's public, deterministic demo.

Run from the repository root while the Next.js app is running:

    python3 tests-qa/selenium_demo_e2e.py

Set TALK2DB_BASE_URL to test a different local/staging deployment. These cases
use the built-in sample dataset; they do not require a real user account or DB.
"""

from __future__ import annotations

import os
import unittest
from pathlib import Path

from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


BASE_URL = os.environ.get("TALK2DB_BASE_URL", "http://localhost:3000").rstrip("/")
DEMO_URL = f"{BASE_URL}/demo"
PAGE_TIMEOUT = 30
QUERY_TIMEOUT = 15


def chromedriver_path() -> str | None:
    """Prefer an explicit override, otherwise use Selenium Manager's cached driver."""
    override = os.environ.get("CHROMEDRIVER")
    if override:
        return override
    cache = Path.home() / ".cache" / "selenium" / "chromedriver" / "linux64"
    candidates = sorted(cache.glob("*/chromedriver"), reverse=True)
    return str(candidates[0]) if candidates else None


def make_driver() -> webdriver.Chrome:
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--window-size=1440,1000")
    options.set_capability("goog:loggingPrefs", {"browser": "ALL"})
    path = chromedriver_path()
    service = Service(path) if path else Service()
    driver = webdriver.Chrome(service=service, options=options)
    driver.set_page_load_timeout(60)
    return driver


class Talk2DBDemoE2E(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.driver = make_driver()
        cls.wait = WebDriverWait(cls.driver, PAGE_TIMEOUT)

    @classmethod
    def tearDownClass(cls) -> None:
        cls.driver.quit()

    def setUp(self) -> None:
        self.driver.get(DEMO_URL)
        self.wait.until(EC.visibility_of_element_located((By.TAG_NAME, "h1")))

    def click_tab(self, label: str) -> None:
        self.wait.until(
            EC.element_to_be_clickable((By.XPATH, f"//button[.//span[normalize-space()='{label}']]"))
        ).click()

    def run_natural_language(self, prompt: str) -> None:
        field = self.wait.until(
            EC.visibility_of_element_located(
                (By.CSS_SELECTOR, "input[placeholder^='e.g. customers']")
            )
        )
        field.clear()
        field.send_keys(prompt)
        self.driver.find_element(By.XPATH, "//button[normalize-space()='Run']").click()

    def result_table(self):
        # Call only after the expected result count appears, so this cannot
        # accidentally return the previous query's still-visible table.
        return self.driver.find_element(By.TAG_NAME, "table")

    def wait_for_result_count(self, count: int) -> None:
        expected = f"RESULTS — {count} ROWS"
        WebDriverWait(self.driver, QUERY_TIMEOUT).until(
            lambda d: expected in d.find_element(By.TAG_NAME, "body").text.upper()
        )

    def test_01_public_demo_is_available_without_sign_in(self) -> None:
        self.assertIn("Try the SQL workspace with sample data", self.driver.find_element(By.TAG_NAME, "h1").text)
        self.assertIn("No login is required", self.driver.find_element(By.TAG_NAME, "body").text)
        self.assertIn("built-in e-commerce dataset", self.driver.find_element(By.TAG_NAME, "body").text)
        self.assertIn("Read-only", self.driver.find_element(By.TAG_NAME, "body").text)
        for label in ("Query Studio", "Data Visualizer", "Schema Explorer", "Data Profiler"):
            self.assertTrue(self.driver.find_elements(
                By.XPATH, f"//button[.//span[normalize-space()='{label}']]"
            ), f"Missing demo tab: {label}")

    def test_02_natural_language_question_returns_matching_customers(self) -> None:
        self.run_natural_language("customers in Canada")
        self.wait_for_result_count(2)
        self.assertIn("NATURAL LANGUAGE CONVERTED TO SQL AND EXECUTED",
                      self.driver.find_element(By.TAG_NAME, "body").text.upper())
        sql = self.driver.find_element(By.TAG_NAME, "textarea").get_attribute("value") or ""
        self.assertIn("country", sql.lower())
        self.assertIn("canada", sql.lower())
        table = self.result_table()
        text = table.text
        self.assertIn("Bob Chen", text)
        self.assertIn("Olivia Tremblay", text)
        self.assertNotIn("Alice Martin", text)

    def test_03_direct_select_can_be_run_and_shows_exact_result_rows(self) -> None:
        self.run_natural_language("SELECT name, country FROM customers WHERE country = 'Canada'")
        self.wait_for_result_count(2)
        table = self.result_table()
        self.assertIn("Bob Chen", table.text)
        self.assertIn("Olivia Tremblay", table.text)
        self.assertNotIn("Grace Li", table.text)
        self.assertIn("RESULTS — 2 ROWS", self.driver.find_element(By.TAG_NAME, "body").text.upper())

    def test_04_low_stock_preset_returns_only_low_stock_items(self) -> None:
        self.driver.find_element(By.XPATH, "//button[normalize-space()='Low Stock Alert']").click()
        self.wait_for_result_count(5)
        table = self.result_table()
        rows = table.find_elements(By.CSS_SELECTOR, "tbody tr")
        self.assertEqual(5, len(rows), "Expected the five products with stock below 100")
        headers = [cell.text.lower() for cell in table.find_elements(By.CSS_SELECTOR, "thead th")]
        stock_col = headers.index("stock")
        for row in rows:
            cells = row.find_elements(By.TAG_NAME, "td")
            self.assertLess(int(cells[stock_col].text), 100)

    def test_05_schema_explorer_switches_table_and_shows_columns(self) -> None:
        self.click_tab("Schema Explorer")
        self.driver.find_element(By.XPATH, "//button[contains(., 'employees')]").click()
        body = self.driver.find_element(By.TAG_NAME, "body").text
        self.assertIn("10 rows · 5 columns", body)
        for column in ("department", "salary", "hire_date"):
            self.assertIn(column, body)
        self.assertIn("Sam Rivera", body)

    def test_06_profiler_updates_metrics_when_table_changes(self) -> None:
        self.click_tab("Data Profiler")
        self.driver.find_element(By.XPATH, "//button[normalize-space()='employees']").click()
        body = self.driver.find_element(By.TAG_NAME, "body").text
        self.assertIn("COLUMN ANALYSIS — EMPLOYEES", body.upper())
        self.assertIn("salary", body)
        self.assertIn("ROWS", body.upper())
        self.assertIn("10", body)

    def test_07_visualizer_renders_expected_business_charts(self) -> None:
        self.click_tab("Data Visualizer")
        body = self.driver.find_element(By.TAG_NAME, "body").text
        self.assertIn("Revenue by Product Category", body)
        self.assertIn("Avg Salary by Department", body)
        self.assertIn("Order Status Distribution", body)
        self.assertIn("Electronics", body)
        self.assertIn("746", body)

    def test_08_login_and_registration_pages_render(self) -> None:
        self.driver.get(f"{BASE_URL}/auth/login")
        self.wait.until(EC.visibility_of_element_located((By.TAG_NAME, "h1")))
        self.assertIn("Sign in to Talk2DB", self.driver.find_element(By.TAG_NAME, "h1").text)
        self.assertTrue(self.driver.find_element(By.CSS_SELECTOR, "input[type='email']").is_displayed())
        self.assertTrue(self.driver.find_element(By.CSS_SELECTOR, "input[type='password']").is_displayed())

        self.driver.get(f"{BASE_URL}/auth/register")
        self.wait.until(EC.visibility_of_element_located((By.TAG_NAME, "h1")))
        self.assertIn("Create an account", self.driver.find_element(By.TAG_NAME, "h1").text)
        self.assertGreaterEqual(len(self.driver.find_elements(By.CSS_SELECTOR, "input[type='password']")), 2)

    def test_09_guest_schema_and_read_only_query_api(self) -> None:
        self.driver.get(DEMO_URL)
        self.wait.until(EC.visibility_of_element_located((By.TAG_NAME, "h1")))
        response = self.driver.execute_async_script("""
            const done = arguments[0];
            (async () => {
              const schemaResponse = await fetch('/api/guest/schema');
              const schema = await schemaResponse.json();
              const queryResponse = await fetch('/api/guest/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sql: "SELECT name, country FROM customers WHERE country = 'Canada'" })
              });
              const query = await queryResponse.json();
              const unsafeResponse = await fetch('/api/guest/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sql: 'SELECT * FROM customers; DELETE FROM customers' })
              });
              done({ schemaStatus: schemaResponse.status, schema,
                queryStatus: queryResponse.status, query, unsafeStatus: unsafeResponse.status });
            })().catch(error => done({ error: String(error) }));
        """)
        self.assertNotIn("error", response, response.get("error"))
        self.assertEqual(200, response["schemaStatus"])
        self.assertEqual(200, response["queryStatus"])
        self.assertEqual(422, response["unsafeStatus"], "Unsafe guest SQL should fail closed")
        self.assertTrue(response["query"]["isDemo"])
        self.assertIn("customers", [table["name"] for table in response["schema"]["tables"]])
        self.assertEqual({"Bob Chen", "Olivia Tremblay"},
                         {row["name"] for row in response["query"]["rows"]})

    def test_10_proxy_redirects_admin_and_keeps_guest_dashboard_open(self) -> None:
        self.driver.get(f"{BASE_URL}/admin")
        self.wait.until(lambda d: "/auth/login" in d.current_url)
        self.assertIn("callbackUrl", self.driver.current_url)

        self.driver.get(f"{BASE_URL}/dashboard")
        self.wait.until(lambda d: "/dashboard" in d.current_url)
        self.assertNotIn("/auth/login", self.driver.current_url)

    def test_11_homepage_has_no_theme_hydration_warning(self) -> None:
        self.driver.get(f"{BASE_URL}/")
        self.wait.until(EC.visibility_of_element_located((By.TAG_NAME, "h1")))
        self.driver.get_log("browser")  # discard messages from earlier cases
        self.driver.refresh()
        self.wait.until(EC.visibility_of_element_located((By.TAG_NAME, "h1")))
        messages = self.driver.get_log("browser")
        hydration_warnings = [
            entry["message"] for entry in messages
            if "hydration" in entry["message"].lower()
        ]
        self.assertEqual([], hydration_warnings, "Unexpected hydration warning in browser console")


if __name__ == "__main__":
    unittest.main(verbosity=2)
