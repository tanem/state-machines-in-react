// Run through `npm run verify`, which builds the app this opens.
import { expect, type Locator, type Page, test } from '@playwright/test'

const collectProblems = (page: Page) => {
  const problems: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') {
      problems.push(`console error: ${message.text()}`)
    }
  })
  page.on('pageerror', (error) => problems.push(`page error: ${error}`))
  page.on('requestfailed', (request) =>
    problems.push(
      `request failed: ${request.url()} ${request.failure()?.errorText}`,
    ),
  )
  page.on('response', (response) => {
    if (response.status() >= 400) {
      problems.push(`${response.status()}: ${response.url()}`)
    }
    // `vite preview` answers a request for a missing file with the page itself.
    const isHtml = response.headers()['content-type']?.startsWith('text/html')
    if (isHtml && !response.request().isNavigationRequest()) {
      problems.push(`missing file: ${response.url()}`)
    }
  })
  return problems
}

// Pauses the menu's next slide part way, so that a state which normally lasts
// under a second can be checked and photographed. Call it before the action
// that starts the slide. It relies on Motion using a browser animation.
const holdNextSlide = (menu: Locator) =>
  menu.evaluate(async (element) => {
    // Longer than the action timeout, so that a failed action is what is reported.
    const deadline = Date.now() + 10_000
    while (element.getAnimations().length === 0) {
      if (Date.now() > deadline) {
        throw new Error('No browser animation started on the menu')
      }
      await new Promise(requestAnimationFrame)
    }
    for (const animation of element.getAnimations()) {
      animation.pause()
      animation.currentTime = 80
    }
  })

const releaseSlide = (menu: Locator) =>
  menu.evaluate((element) =>
    element.getAnimations().forEach((animation) => animation.play()),
  )

test('the menu slides open and closed', async ({ page }) => {
  const problems = collectProblems(page)
  const button = page.getByTestId('menu-button')
  const status = page.getByTestId('menu-status')
  const menu = button.locator('..')

  const expectState = async (name: string, label: string) => {
    await expect(status).toHaveText(name)
    await expect(button).toHaveText(label)
    await expect(button).toBeInViewport({ ratio: 1 })
  }
  const expectAt = (x: number) =>
    expect
      .poll(() => menu.boundingBox())
      .toEqual({ height: 600, width: 380, x, y: 0 })
  const expectPartWay = async () => {
    const { x } = (await menu.boundingBox())!
    expect(x).toBeGreaterThan(-280)
    expect(x).toBeLessThan(-10)
  }
  const screenshot = (name: string) =>
    page.screenshot({ path: `verify-results/screenshots/${name}.png` })

  try {
    await page.goto('/', { waitUntil: 'networkidle' })
    await expectState('closed', 'open')
    await expectAt(-290)
    await screenshot('1-closed')

    await Promise.all([holdNextSlide(menu), button.click()])
    await expectState('opening', 'close')
    await expectPartWay()
    await screenshot('2-opening')

    await releaseSlide(menu)
    await expectState('open', 'close')
    await expectAt(0)
    await screenshot('3-open')

    await Promise.all([holdNextSlide(menu), page.keyboard.press('Escape')])
    await expectState('closing', 'open')
    await expectPartWay()
    await screenshot('4-closing')

    await releaseSlide(menu)
    await expectState('closed', 'open')
    await expectAt(-290)
  } finally {
    // Soft, so that a failed check is reported along with these, which often
    // explain it.
    expect.soft(problems).toEqual([])
  }
})
