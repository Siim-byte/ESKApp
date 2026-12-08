import { afterAll, beforeAll, describe, expect, it } from "vitest"
import selenium, { type WebDriver } from "selenium-webdriver"
import chrome from "selenium-webdriver/chrome.js"

const { Builder, By, Key, until } = selenium
type Locator = ReturnType<typeof By.xpath>
//./constants
const BASE = process.env.E2E_BASE_URL ?? "http://localhost:5173"
const API = process.env.E2E_API_URL ?? "http://localhost:8080"
const WAIT = 10_000
const PANEL = "//section[h3[normalize-space()='Comments']]"

const row = (text: string): Locator => By.xpath(`${PANEL}//li[.//p[normalize-space()='${text}']]`)
const inRow = (text: string, relative: string): Locator =>
  By.xpath(`${PANEL}//li[.//p[normalize-space()='${text}']]${relative}`)
const buttonIn = (text: string, label: string) => inRow(text, `//button[normalize-space()='${label}']`)

describe("comments CRUD as admin", () => {
  const stamp = Date.now()
  const parkName = `E2E Park ${stamp}`
  const textA = `E2E comment A ${stamp}`
  const textAEdited = `${textA} changed`
  const textB = `E2E comment B ${stamp}`
  let driver: WebDriver
  let cookie = ""
  let parkId = ""

  const api = (path: string, init: RequestInit = {}) =>
    fetch(API + path, { ...init, headers: { "Content-Type": "application/json", Cookie: cookie } })
  const apiComments = async () =>
    (await (await api(`/usercomments/skatepark/${parkId}`)).json()) as
      { commentsID: string; content: string; Is_hidden: boolean }[]

  const click = async (locator: Locator) => {
    const element = await driver.wait(until.elementLocated(locator), WAIT)
    await driver.wait(until.elementIsEnabled(element), WAIT)
    await element.click()
  }
  const acceptDialog = async () => {
    await driver.wait(until.alertIsPresent(), WAIT)
    await driver.switchTo().alert().accept()
  }
  const waitGone = (locator: Locator) =>
    driver.wait(async () => (await driver.findElements(locator)).length === 0, WAIT)
  const post = async (text: string) => {
    await driver.findElement(By.css("textarea[placeholder='Write a comment']")).sendKeys(text)
    await click(By.xpath(`${PANEL}//button[normalize-space()='Post comment']`))
    await driver.wait(until.elementLocated(row(text)), WAIT)
  }

  beforeAll(async () => {
    const { E2E_ADMIN_EMAIL: email, E2E_ADMIN_PASSWORD: password } = process.env
    if (!email || !password) throw new Error("Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD in frontend/.env.test")

    const login = await fetch(`${API}/authentication`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ Email: email, Password_hash: password }),
    })
    if (!login.ok) throw new Error(`API login failed: ${login.status}`)
    cookie = login.headers.getSetCookie().find((c) => c.startsWith("accessToken="))!.split(";")[0]!

    const park = await api("/skateparks", {
      method: "POST",
      body: JSON.stringify({
        name: parkName, description: "E2E fixture", city: "Tallinn", address: "E2E street 1",
        latitude: "59.43", longitude: "24.75",
      }),
    })
    const location = park.headers.get("location")
    if (!location) throw new Error(`Fixture park failed (${park.status}). Is ${email} an admin in the DB?`)
    parkId = location.split("/").pop()!

    const options = new chrome.Options().addArguments("--window-size=1400,1000")
    if (process.env.HEADLESS !== "false") options.addArguments("--headless=new")
    driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build()

    await driver.get(`${BASE}/login`)
    await (await driver.wait(until.elementLocated(By.id("UserName")), WAIT)).sendKeys(email)
    await driver.findElement(By.id("Password")).sendKeys(password)
    await driver.findElement(By.css("form button[type='submit']")).click()
    await driver.wait(until.elementLocated(By.id("RL_Profile")), WAIT)

    await click(By.xpath(`//button[normalize-space()='${parkName}']`))
    await driver.wait(until.elementLocated(By.xpath(PANEL)), WAIT)
  })

  afterAll(async () => {
    await driver?.quit()
    if (!parkId) return
    for (const comment of await apiComments()) {
      await api(`/usercomments/${comment.commentsID}/permanent`, { method: "DELETE" })
    }
    await api(`/skateparks/${parkId}`, { method: "DELETE" })
  })

  it("CREATE: loob kommentaari", async () => {
    await post(textA)
    expect(await driver.findElement(By.css("textarea[placeholder='Write a comment']")).getAttribute("value")).toBe("")
  })

  it("READ: vaatab kas comment on nähtav", async () => {
    expect(await driver.findElements(inRow(textA, "//small[normalize-space()='[hidden]']"))).toHaveLength(0)
    expect((await apiComments()).find((c) => c.content === textA)?.Is_hidden).toBe(false)
  })

  it("UPDATE: editib commenti", async () => {
    const li = await driver.wait(until.elementLocated(row(textA)), WAIT)
    await li.findElement(By.xpath(".//button[normalize-space()='Edit']")).click()
    await driver.wait(async () => (await li.findElements(By.css("textarea"))).length > 0, WAIT)
    const field = li.findElement(By.css("textarea"))
    await field.sendKeys(Key.chord(Key.CONTROL, "a"), Key.BACK_SPACE)
    await field.sendKeys(textAEdited)
    await li.findElement(By.xpath(".//button[normalize-space()='Save']")).click()
    await driver.wait(until.elementLocated(row(textAEdited)), WAIT)
    expect((await apiComments()).some((c) => c.content === textAEdited)).toBe(true)
  })

  it("DELETE: SOFT DELETES commenti", async () => {
    await click(buttonIn(textAEdited, "Delete"))
    await acceptDialog()
    await waitGone(row(textAEdited))
    expect((await apiComments()).find((c) => c.content === textAEdited)?.Is_hidden).toBe(true)
  })

  it("HARD DELETE: admin HARD DELETES tavalise commenti", async () => {
    await post(textB)
    await driver.wait(until.elementLocated(inRow(textAEdited, "//small[normalize-space()='[hidden]']")), WAIT)
    await click(buttonIn(textB, "Delete permanently"))
    await acceptDialog()
    await waitGone(row(textB))
    expect((await apiComments()).some((c) => c.content === textB)).toBe(false)
  })

  it("HARD DELETE: admin HARD DELETES commenti", async () => {
    await click(buttonIn(textAEdited, "Delete permanently"))
    await acceptDialog()
    await waitGone(row(textAEdited))
    expect(await apiComments()).toHaveLength(0)
  })
})