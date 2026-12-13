import { expect, Page, test } from "@playwright/test";

async function dragCardToTarget(
  page: Page,
  cardTestId: string,
  targetTestId: string
) {
  const source = page.getByTestId(cardTestId);
  const target = page.getByTestId(targetTestId);

  const sourceBox = await source.boundingBox();
  const targetBox = await target.boundingBox();
  if (!sourceBox || !targetBox) {
    throw new Error(`Missing bounding box for ${cardTestId} or ${targetTestId}`);
  }

  const startX = sourceBox.x + sourceBox.width / 2;
  const startY = sourceBox.y + sourceBox.height / 2;
  const endX = targetBox.x + targetBox.width / 2;
  const endY = targetBox.y + Math.min(targetBox.height / 2, 120);

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 12, startY + 8, { steps: 5 });
  await page.mouse.move(endX, endY, { steps: 18 });
  await page.waitForTimeout(100);
  await page.mouse.up();
  await page.waitForTimeout(300);
}

test.describe("Cadence Kanban Board E2E", () => {
  test("renders five columns with dummy data and zero console or page errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Cadence" })).toBeVisible();
    for (const columnId of [
      "col-backlog",
      "col-ready",
      "col-progress",
      "col-review",
      "col-done",
    ]) {
      await expect(page.getByTestId(`column-${columnId}`)).toBeVisible();
    }

    await expect(page.getByText("Audit API rate-limit headers")).toBeVisible();
    await expect(
      page.getByText(
        "Verify burst limits and Retry-After responses across public gateway endpoints."
      )
    ).toBeVisible();
    await expect(page.getByText("Maya Lin").first()).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test("switches cleanly between day and night themes", async ({ page }) => {
    await page.goto("/");

    const shell = page.getByTestId("board-shell");
    const toggle = page.getByTestId("theme-toggle");

    await expect(shell).toHaveAttribute("data-theme", "day");
    const dayBg = await shell.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(dayBg).toBe("rgb(243, 246, 251)");

    await toggle.click();
    await expect(shell).toHaveAttribute("data-theme", "night");
    const nightBg = await shell.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(nightBg).toBe("rgb(9, 13, 22)");

    await toggle.click();
    await expect(shell).toHaveAttribute("data-theme", "day");
  });

  test("renames columns inline and handles escape cancellation", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Backlog", exact: true }).click();
    const backlogInput = page.getByRole("textbox", {
      name: "Column name for Backlog",
    });
    await backlogInput.fill("Incoming");
    await backlogInput.press("Enter");
    await expect(page.getByRole("button", { name: "Incoming", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Ready", exact: true }).click();
    const readyInput = page.getByRole("textbox", { name: "Column name for Ready" });
    await readyInput.fill("Abandoned Name");
    await readyInput.press("Escape");
    await expect(page.getByRole("button", { name: "Ready", exact: true })).toBeVisible();
  });

  test("adds and deletes cards using dialog and quick-pick assignee", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Add card to In Progress" }).click();
    await page.getByLabel("Title").fill("Configure canary alerts");
    await page
      .getByLabel("Details")
      .fill("Alert on p99 latency regression above 250ms.");
    await page.getByLabel("Responsible Person").fill("Elena Vance");
    await page.getByRole("button", { name: "Create Card" }).click();

    await expect(page.getByText("Configure canary alerts")).toBeVisible();
    await expect(page.getByText("Elena Vance")).toBeVisible();
    await expect(page.getByTestId("column-count-col-progress")).toHaveText("3");

    await page.getByRole("button", { name: "Delete Configure canary alerts" }).click();
    await expect(page.getByText("Configure canary alerts")).toBeHidden();
    await expect(page.getByTestId("column-count-col-progress")).toHaveText("2");

    await page.getByRole("button", { name: "New Card" }).click();
    await page.getByLabel("Column").selectOption("col-done");
    await page.getByLabel("Title").fill("Verify release notes");
    await page.getByRole("dialog").getByRole("button", { name: "Priya Patel" }).click();
    await page.getByRole("button", { name: "Create Card" }).click();

    await expect(
      page.getByTestId("column-col-done").getByText("Verify release notes")
    ).toBeVisible();
    await expect(page.getByTestId("column-count-col-done")).toHaveText("3");
  });

  test("drags a card between columns and into an emptied column", async ({ page }) => {
    await page.goto("/");

    await page
      .getByRole("button", { name: "Delete Draft Q3 release readiness checklist" })
      .click();
    await page
      .getByRole("button", { name: "Delete Optimize invoice PDF rendering" })
      .click();

    await expect(page.getByTestId("column-count-col-ready")).toHaveText("0");
    await expect(
      page.getByTestId("column-col-ready").getByText("Drop a card here")
    ).toBeVisible();

    await dragCardToTarget(page, "card-card-1", "column-dropzone-col-ready");

    await expect(page.getByTestId("column-count-col-backlog")).toHaveText("1");
    await expect(page.getByTestId("column-count-col-ready")).toHaveText("1");
    await expect(
      page.getByTestId("column-col-ready").getByText("Audit API rate-limit headers")
    ).toBeVisible();

    await dragCardToTarget(page, "card-card-1", "card-card-7");

    await expect(page.getByTestId("column-count-col-ready")).toHaveText("0");
    await expect(page.getByTestId("column-count-col-review")).toHaveText("3");
    await expect(
      page.getByTestId("column-col-review").getByText("Audit API rate-limit headers")
    ).toBeVisible();
  });

  test("resets in-memory state on page reload (no persistence)", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "New Card" }).click();
    await page.getByLabel("Title").fill("Ephemeral task");
    await page.getByLabel("Responsible Person").fill("Maya Lin");
    await page.getByRole("button", { name: "Create Card" }).click();
    await expect(page.getByText("Ephemeral task")).toBeVisible();

    await page.reload();
    await expect(page.getByText("Ephemeral task")).toBeHidden();
    await expect(page.getByTestId("column-count-col-backlog")).toHaveText("2");
  });

  test("renders cleanly on mobile viewport without page-level overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Cadence" })).toBeVisible();
    await expect(page.getByTestId("column-col-backlog")).toBeVisible();

    const pageOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(pageOverflow).toBe(false);
  });
});
