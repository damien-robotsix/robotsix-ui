import { describe, it, expect, beforeEach } from "vitest";
import { mountAppShell } from "../../src/app-shell/appshell.js";

let host: HTMLElement;

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
});

describe("mountAppShell", () => {
  it("renders the brand and ordered nav items with active highlighting", () => {
    const shell = mountAppShell(host, {
      brand: "File Hub",
      navItems: [
        { label: "Files", href: "/files", icon: "📁" },
        { label: "Jobs", href: "/jobs", active: true },
      ],
    });

    expect(shell.element).toBe(host.querySelector(".rsu-appshell"));
    expect(host.querySelector(".rsu-appshell-brand")?.textContent).toBe("File Hub");

    const links = host.querySelectorAll(".rsu-appshell-link");
    expect(links).toHaveLength(2);
    expect((links[0] as HTMLAnchorElement).getAttribute("href")).toBe("/files");
    expect(links[0].querySelector(".rsu-appshell-icon")?.textContent).toBe("📁");
    expect(links[1].classList.contains("rsu-appshell-link--active")).toBe(true);
    expect(links[1].getAttribute("aria-current")).toBe("page");
    expect(links[0].getAttribute("aria-current")).toBeNull();
  });

  it("shows the settings link only when settingsHref is provided", () => {
    const shell = mountAppShell(host, { settingsHref: "/settings" });
    const settings = host.querySelector(".rsu-appshell-settings") as HTMLAnchorElement;
    expect(settings.hidden).toBe(false);
    expect(settings.getAttribute("href")).toBe("/settings");

    shell.destroy();
    mountAppShell(host, {});
    expect((host.querySelector(".rsu-appshell-settings") as HTMLAnchorElement).hidden).toBe(true);
  });

  it("renders nav labels and right-slot strings as text, never as markup", () => {
    mountAppShell(host, {
      navItems: [{ label: "<b>Files</b>", href: "/files?a=1&b=2" }],
      rightSlot: "<b>Healthy</b>",
    });

    const link = host.querySelector(".rsu-appshell-link") as HTMLAnchorElement;
    expect(link.querySelector("b")).toBeNull();
    expect(link.textContent).toBe("<b>Files</b>");

    const slot = host.querySelector(".rsu-appshell-slot") as HTMLElement;
    expect(slot.querySelector("b")).toBeNull();
    expect(slot.textContent).toBe("<b>Healthy</b>");
  });

  it("appends a right-slot element", () => {
    const badge = document.createElement("span");
    badge.className = "rsu-badge rsu-badge--success";
    badge.textContent = "Healthy";
    mountAppShell(host, { rightSlot: badge });

    const slot = host.querySelector(".rsu-appshell-slot") as HTMLElement;
    expect(slot.contains(badge)).toBe(true);
    expect(slot.querySelector(".rsu-badge--success")?.textContent).toBe("Healthy");
  });

  it("toggles the collapsed nav through the hamburger button", () => {
    mountAppShell(host, { navItems: [{ label: "Files", href: "/files" }] });
    const root = host.querySelector(".rsu-appshell") as HTMLElement;
    const toggle = host.querySelector(".rsu-appshell-toggle") as HTMLButtonElement;

    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(root.classList.contains("rsu-appshell--open")).toBe(false);

    toggle.click();
    expect(root.classList.contains("rsu-appshell--open")).toBe(true);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");

    toggle.click();
    expect(root.classList.contains("rsu-appshell--open")).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("renders a skip link as the first child of the shell", () => {
    mountAppShell(host, {});

    const root = host.querySelector(".rsu-appshell") as HTMLElement;
    const skip = host.querySelector(".rsu-appshell-skip-link") as HTMLAnchorElement;

    expect(root.firstElementChild).toBe(skip);
    expect(skip.tagName.toLowerCase()).toBe("a");
    expect(skip.getAttribute("href")).toBe("#main");
    expect(skip.textContent).toBe("Skip to main content");
    expect(skip.classList.contains("rsu-appshell-skip-link")).toBe(true);
    expect(skip.classList.contains("sr-only")).toBe(true);
  });

  it("moves focus to the first nav link when the toggle opens the nav", () => {
    mountAppShell(host, { navItems: [{ label: "Files", href: "/files" }] });
    const toggle = host.querySelector(".rsu-appshell-toggle") as HTMLButtonElement;

    toggle.click();
    expect(host.querySelector(".rsu-appshell")?.classList.contains("rsu-appshell--open")).toBe(
      true,
    );
    expect(document.activeElement).toBe(host.querySelector(".rsu-appshell-link"));
  });

  it("closes the nav on Escape and returns focus to the toggle", () => {
    mountAppShell(host, { navItems: [{ label: "Files", href: "/files" }] });
    const root = host.querySelector(".rsu-appshell") as HTMLElement;
    const toggle = host.querySelector(".rsu-appshell-toggle") as HTMLButtonElement;

    toggle.click();
    const firstLink = host.querySelector(".rsu-appshell-link") as HTMLElement;
    expect(document.activeElement).toBe(firstLink);

    firstLink.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

    expect(root.classList.contains("rsu-appshell--open")).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle);
  });

  it("treats Escape while the nav is closed as a no-op", () => {
    mountAppShell(host, { navItems: [{ label: "Files", href: "/files" }] });
    const root = host.querySelector(".rsu-appshell") as HTMLElement;
    const toggle = host.querySelector(".rsu-appshell-toggle") as HTMLButtonElement;
    const firstLink = host.querySelector(".rsu-appshell-link") as HTMLElement;

    firstLink.focus();
    firstLink.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

    expect(root.classList.contains("rsu-appshell--open")).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("clears the container on destroy", () => {
    const shell = mountAppShell(host, { brand: "File Hub" });
    expect(host.querySelector(".rsu-appshell")).not.toBeNull();

    shell.destroy();
    expect(host.querySelector(".rsu-appshell")).toBeNull();
  });
});
