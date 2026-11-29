import { test, expect } from '@playwright/test';

test('certificates page has full-width category navbar with rounded highlight, no outer border, no counts, and Technical & Practical Skills on the left', async ({ page }) => {
  await page.goto('/certificates');
  const tablist = page.getByRole('tablist', { name: 'Certificate categories' });
  await expect(tablist).toBeVisible();

  const tabs = tablist.getByRole('tab');
  await expect(tabs).toHaveCount(2);
  await expect(tabs.nth(0)).toHaveText('Technical & Practical Skills');
  await expect(tabs.nth(1)).toHaveText('Knowledge & Literacy');
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'false');

  // Verify skills is on the left, the tablist spans the full container width, has no outer border, and uses rounded corners (not pill 999px)
  const [box0, box1, listBox, panelBox] = [
    (await tabs.nth(0).boundingBox())!,
    (await tabs.nth(1).boundingBox())!,
    (await tablist.boundingBox())!,
    (await page.locator('.cert-panels').boundingBox())!,
  ];
  expect(box0.x).toBeLessThan(box1.x);
  expect(Math.abs(listBox.width - panelBox.width)).toBeLessThanOrEqual(2);
  expect(await tablist.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe('0px');
  expect(await tabs.nth(0).evaluate((el) => getComputedStyle(el).borderRadius)).toBe('12px');
});

test('Technical & Practical Skills lists 4 Coursera certificates from newest to oldest with credential links', async ({ page }) => {
  await page.goto('/certificates');
  const skillsPanel = page.locator('#panel-skills');
  await expect(skillsPanel).toBeVisible();

  const cards = skillsPanel.locator('[data-cert-card]');
  await expect(cards).toHaveCount(4);

  await expect(cards.locator('h2')).toHaveText([
    'Ask Questions to Make Data-Driven Decisions',
    'Supervised Machine Learning: Regression and Classification',
    'Foundations: Data, Data, Everywhere',
    'Understanding Digital Transformation',
  ]);

  await expect(cards.nth(0).locator('.issued')).toHaveText('29 Nov 2026');
  await expect(cards.nth(1).locator('.issued')).toHaveText('28 Nov 2026');
  await expect(cards.nth(2).locator('.issued')).toHaveText('25 Nov 2026');
  await expect(cards.nth(3).locator('.issued')).toHaveText('19 Nov 2026');

  // Each skills certificate has a credential link opening in a new tab
  const expectedUrls = [
    'https://www.coursera.org/account/accomplishments/verify/0VF9RXHP17JA',
    'https://coursera.org/share/bb38be91f108fa806efc1fc38edaadd9',
    'https://coursera.org/share/179c8934e1789fbc7f4760bf53cf4d58',
    'https://coursera.org/share/5b1ad5ee2c242c977421858d422eb821',
  ];
  for (let i = 0; i < 4; i++) {
    const cred = cards.nth(i).locator('a.credential');
    await expect(cred).toHaveAttribute('href', expectedUrls[i]!);
    await expect(cred).toHaveAttribute('target', '_blank');
    await expect(cred).toHaveAttribute('rel', 'noopener noreferrer');
  }
});

test('switching to Knowledge & Literacy shows 6 Rakyat Digital certificates from newest to oldest without credential links', async ({ page }) => {
  await page.goto('/certificates');
  const tablist = page.getByRole('tablist', { name: 'Certificate categories' });
  const literacyTab = tablist.getByRole('tab', { name: /Knowledge & Literacy/ });

  await literacyTab.click();
  await expect(literacyTab).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(/\?tab=literacy$/);

  const literacyPanel = page.locator('#panel-literacy');
  await expect(literacyPanel).toBeVisible();

  const cards = literacyPanel.locator('[data-cert-card]');
  await expect(cards).toHaveCount(6);
  await expect(cards.locator('h2')).toHaveText([
    'Agentic AI for All',
    'Cloud untuk Rakyat',
    'Generative AI',
    'CyberSAFE untuk Rakyat',
    'AI Safety',
    'AI Nation 2030: The MADANI Approach',
  ]);

  // None of the 6 literacy certificates have a credential link
  await expect(literacyPanel.locator('a.credential')).toHaveCount(0);
});

test('desktop card layout: picture on the left, title and right-aligned date on the same top line', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/certificates');

  const card = page.locator('#panel-skills [data-cert-card]').first();
  const media = (await card.locator('.media').boundingBox())!;
  const title = (await card.locator('h2').boundingBox())!;
  const issued = (await card.locator('.issued').boundingBox())!;
  const details = (await card.locator('.details').boundingBox())!;

  // Picture is on the left of the details column
  expect(media.x + media.width).toBeLessThan(details.x + 2);
  // Issued date is to the right of the title and right-aligned to the details column
  expect(issued.x).toBeGreaterThan(title.x + title.width - 1);
  expect(Math.abs(issued.x + issued.width - (details.x + details.width))).toBeLessThanOrEqual(4);
});
