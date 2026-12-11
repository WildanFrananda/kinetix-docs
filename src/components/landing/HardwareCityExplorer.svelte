<script lang="ts">
  import { onMount } from "svelte";
  import type { HardwareAnimKind } from "../../site/types/hardware_anim_kind.type";
  import type { HardwareAnimRecord } from "../../site/types/hardware_anim_record.type";
  import type { HardwareBayId } from "../../site/types/hardware_bay_id.type";
  import type { HardwareCityMode } from "../../site/types/hardware_city_mode.type";
  import type { HardwareCityMonument } from "../../site/types/hardware_city_monument.type";
  import type { HardwareCityProps } from "../../site/types/hardware_city_props.type";
  import type { HardwareRackSlot } from "../../site/types/hardware_rack_slot.type";
  import type { HardwareRepoId } from "../../site/types/hardware_repo_id.type";
  import type { HardwareSlideMode } from "../../site/types/hardware_slide_mode.type";
  import {
    CITY_FINALE_STEP,
    CITY_MONUMENT_COUNT,
    CITY_SPOTLIGHT_SCALE,
    CITY_TOTAL_STEPS,
    computeCameraTarget,
    computeIsoSpinMatrix,
    computeOscAngle,
    computeSlideFactor,
    computeTrackScrollProgress,
    formatCameraTransform,
    formatCityReadout,
    formatStepCounter,
    revealedCountForStep,
    scrollProgressForStep,
    stepCriticallyDampedSpring,
    stepFromScrollProgress
  } from "./anatomy/hardware_city_model";
  import "./anatomy/hardware_rack.css";
  import "./anatomy/switchboard_rig.css";

  const STICKY_TOP_FALLBACK_PX = 68;

  let { slots, tabs, labels, city }: HardwareCityProps = $props();

  let activeBay = $state<HardwareBayId>("all");
  let mode = $state<HardwareCityMode>("scroll");
  let activeStep = $state(0);
  let selectedId = $state<HardwareRepoId>("api-gateway");
  let reducedMotion = $state(false);
  let theme = $state<"dark" | "light">("dark");
  let liveAnnouncement = $state("");
  let readoutText = $state("");

  let rootElement: HTMLDivElement | null = null;
  let trackElement: HTMLDivElement | null = null;
  let stickyElement: HTMLDivElement | null = null;
  let stageElement: HTMLDivElement | null = null;
  let chapterStripElement: HTMLDivElement | null = null;

  const isTrackTall = $derived(mode === "scroll" && !reducedMotion);
  const fullCityOverview = $derived(
    mode === "panorama" || reducedMotion || activeStep >= CITY_FINALE_STEP
  );
  const revealedCount = $derived(revealedCountForStep(activeStep, fullCityOverview));

  const orderedSlots = $derived(
    [...slots].sort((left, right) => left.plotOrder - right.plotOrder)
  );

  const activeSlot = $derived<HardwareRackSlot>(
    slots.find((slot) => slot.id === selectedId) ?? orderedSlots[0] ?? slots[0]
  );

  const activeMonument = $derived<HardwareCityMonument | undefined>(
    city.monuments.find((monument) => monument.id === activeSlot.id)
  );

  const stepBadgeText = $derived(
    fullCityOverview
      ? `${formatStepCounter(CITY_FINALE_STEP)} · ${labels.finaleBadge}`
      : `${labels.chapterPrefix} ${formatStepCounter(activeStep)}`
  );

  const accessibleStageValue = $derived(
    fullCityOverview
      ? `${labels.finaleBadge}: ${activeSlot.gridCoord} ${activeSlot.hardwareTitle}`
      : `${formatStepCounter(activeStep)}: ${activeSlot.gridCoord} ${activeSlot.hardwareTitle}`
  );

  const displayReadout = $derived(
    readoutText.length > 0
      ? readoutText
      : formatCityReadout(
          activeSlot,
          revealedCount,
          fullCityOverview,
          fullCityOverview ? 1 : CITY_SPOTLIGHT_SCALE,
          labels
        )
  );

  let syncDomCallback: (() => void) | null = null;
  let scrollToStepCallback: ((step: number) => void) | null = null;

  function monogram(text: string): string {
    const parts = text.split(/[\s./+-]+/).filter((part) => part.length > 0);

    if (parts.length > 1) {
      return parts
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");
    }

    return `${text.charAt(0).toUpperCase()}${text.charAt(1).toLowerCase()}`;
  }

  function padTwo(num: number): string {
    return String(num).padStart(2, "0");
  }

  function isRepoId(candidate: string | null): candidate is HardwareRepoId {
    if (candidate === null) {
      return false;
    }

    return slots.some((slot) => slot.id === candidate);
  }

  function slotForOrder(order: number): HardwareRackSlot | undefined {
    return orderedSlots.find((slot) => slot.plotOrder === order);
  }

  function announceSlot(slot: HardwareRackSlot, isFinale: boolean): void {
    const prefix = isFinale ? labels.finaleBadge : `${labels.figPrefix} ${slot.gridCoord}`;
    liveAnnouncement = `${prefix}: ${slot.hardwareTitle}`;
  }

  function scrollChapterPillIntoView(key: string): void {
    if (chapterStripElement === null) {
      return;
    }

    const button = chapterStripElement.querySelector<HTMLButtonElement>(
      `[data-chapter-key="${key}"]`
    );

    button?.scrollIntoView({
      block: "nearest",
      inline: "nearest"
    });
  }

  function jumpToStep(targetStep: number, fromUser: boolean): void {
    const clamped = Math.max(0, Math.min(CITY_FINALE_STEP, targetStep));
    activeStep = clamped;

    if (clamped < CITY_FINALE_STEP) {
      const targetSlot = slotForOrder(clamped + 1);

      if (targetSlot !== undefined) {
        selectedId = targetSlot.id;

        if (fromUser) {
          announceSlot(targetSlot, false);
        }
      }

      scrollChapterPillIntoView(String(clamped));
    } else {
      if (fromUser) {
        announceSlot(activeSlot, true);
      }

      scrollChapterPillIntoView("finale");
    }

    if (fromUser && mode === "scroll" && !reducedMotion) {
      scrollToStepCallback?.(clamped);
    }

    syncDomCallback?.();
  }

  function selectMonumentDirect(id: HardwareRepoId, fromUser: boolean): void {
    const chosen = slots.find((slot) => slot.id === id);

    if (chosen === undefined) {
      return;
    }

    selectedId = chosen.id;

    if (mode === "panorama" || reducedMotion || activeStep >= CITY_FINALE_STEP) {
      if (fromUser) {
        announceSlot(chosen, true);
      }
    } else if (chosen.plotOrder > revealedCount) {
      jumpToStep(chosen.plotOrder - 1, fromUser);

      return;
    } else if (fromUser) {
      announceSlot(chosen, false);
    }

    syncDomCallback?.();
  }

  function toggleCityMode(): void {
    if (mode === "scroll") {
      mode = "panorama";
      activeStep = CITY_FINALE_STEP;
      announceSlot(activeSlot, true);
    } else {
      mode = "scroll";
      activeBay = "all";
      const targetStep = Math.max(0, Math.min(CITY_MONUMENT_COUNT - 1, activeSlot.plotOrder - 1));
      activeStep = targetStep;
      announceSlot(activeSlot, false);
    }

    syncDomCallback?.();
  }

  function selectBay(bayId: HardwareBayId, buttonEl: HTMLButtonElement): void {
    activeBay = bayId;
    buttonEl.scrollIntoView({
      block: "nearest",
      inline: "nearest"
    });

    if (bayId !== "all") {
      mode = "panorama";
      activeStep = CITY_FINALE_STEP;
      const matching = orderedSlots.filter((slot) => slot.bay === bayId);
      const alreadyInBay = matching.some((slot) => slot.id === selectedId);

      if (!alreadyInBay && matching[0] !== undefined) {
        selectedId = matching[0].id;
        announceSlot(matching[0], true);
      }
    }

    syncDomCallback?.();
  }

  function stepChapter(delta: number): void {
    if (mode === "panorama" || reducedMotion) {
      const pool =
        activeBay === "all"
          ? orderedSlots
          : orderedSlots.filter((slot) => slot.bay === activeBay);

      if (pool.length === 0) {
        return;
      }

      const currentIndex = pool.findIndex((slot) => slot.id === selectedId);
      const baseIndex = currentIndex >= 0 ? currentIndex : 0;
      const nextSlot = pool[(baseIndex + delta + pool.length) % pool.length];

      if (nextSlot !== undefined) {
        selectMonumentDirect(nextSlot.id, true);
        scrollChapterPillIntoView(String(nextSlot.plotOrder - 1));
      }

      return;
    }

    const nextStep = Math.max(0, Math.min(CITY_FINALE_STEP, activeStep + delta));
    jumpToStep(nextStep, true);
  }

  function handleStageClick(event: MouseEvent): void {
    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const group = target.closest("[data-monument]");

    if (group === null) {
      return;
    }

    const rawId = group.getAttribute("data-monument");

    if (isRepoId(rawId)) {
      selectMonumentDirect(rawId, true);
    }
  }

  function handleStagePointerMove(event: PointerEvent): void {
    if (!fullCityOverview || event.pointerType !== "mouse") {
      return;
    }

    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const group = target.closest("[data-monument]");

    if (group === null) {
      return;
    }

    const rawId = group.getAttribute("data-monument");

    if (!isRepoId(rawId) || rawId === selectedId) {
      return;
    }

    if (activeBay !== "all") {
      const candidate = slots.find((slot) => slot.id === rawId);

      if (candidate === undefined || candidate.bay !== activeBay) {
        return;
      }
    }

    selectedId = rawId;
    syncDomCallback?.();
  }

  function handleStageKeydown(event: KeyboardEvent): void {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      stepChapter(1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      stepChapter(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      if (mode === "panorama" || reducedMotion) {
        const first = orderedSlots[0];
        if (first !== undefined) {
          selectMonumentDirect(first.id, true);
        }
      } else {
        jumpToStep(0, true);
      }
    } else if (event.key === "End") {
      event.preventDefault();
      jumpToStep(CITY_FINALE_STEP, true);
    } else if (event.key === " ") {
      event.preventDefault();
      toggleCityMode();
    }
  }

  $effect(() => {
    void activeStep;
    void selectedId;
    void mode;
    void activeBay;
    void reducedMotion;
    syncDomCallback?.();
  });

  onMount(() => {
    const root = rootElement;
    const stage = stageElement;

    if (root === null || stage === null) {
      return;
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion = motionQuery.matches;

    function syncTheme(): void {
      theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    }

    syncTheme();

    const themeObserver = new MutationObserver(() => {
      syncTheme();
    });

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"]
    });

    const initialTarget = computeCameraTarget(
      activeMonument,
      motionQuery.matches || mode === "panorama",
      city.width,
      city.height
    );

    const scaleSpring = { x: initialTarget.scale, v: 0 };
    const focusXSpring = { x: initialTarget.focusX, v: 0 };
    const focusYSpring = { x: initialTarget.focusY, v: 0 };

    const slotById = new Map<string, HardwareRackSlot>(
      slots.map((slot) => [slot.id, slot])
    );

    function parseAnimKind(raw: string | null): HardwareAnimKind | null {
      if (
        raw === "spin" ||
        raw === "osc" ||
        raw === "slide" ||
        raw === "pulse" ||
        raw === "blink" ||
        raw === "flow"
      ) {
        return raw;
      }

      return null;
    }

    function collectAnimRecords(stageEl: HTMLDivElement): HardwareAnimRecord[] {
      const nodes = stageEl.querySelectorAll<SVGGElement>(".kx-city-anim");
      const records: HardwareAnimRecord[] = [];

      nodes.forEach((el) => {
        const kind = parseAnimKind(el.getAttribute("data-anim"));

        if (kind === null) {
          return;
        }

        const basisParts = (el.getAttribute("data-basis") ?? "")
          .split(",")
          .map((part) => Number.parseFloat(part));
        const monumentEl = el.closest<SVGGElement>("[data-monument]");
        const slideMode: HardwareSlideMode =
          el.getAttribute("data-mode") === "tap" ? "tap" : "pingpong";

        records.push({
          el,
          monumentEl,
          kind,
          cx: Number.parseFloat(el.getAttribute("data-cx") ?? "0") || 0,
          cy: Number.parseFloat(el.getAttribute("data-cy") ?? "0") || 0,
          ux: Number.isFinite(basisParts[0]) ? basisParts[0] : 1,
          uy: Number.isFinite(basisParts[1]) ? basisParts[1] : 0,
          vx: Number.isFinite(basisParts[2]) ? basisParts[2] : 0,
          vy: Number.isFinite(basisParts[3]) ? basisParts[3] : 1,
          dx: Number.parseFloat(el.getAttribute("data-dx") ?? "0") || 0,
          dy: Number.parseFloat(el.getAttribute("data-dy") ?? "0") || 0,
          speed: Number.parseFloat(el.getAttribute("data-speed") ?? "1.6") || 1.6,
          amp: Number.parseFloat(el.getAttribute("data-amp") ?? "0.45") || 0.45,
          phase: Number.parseFloat(el.getAttribute("data-phase") ?? "0") || 0,
          mode: slideMode,
          clock: 0
        });
      });

      return records;
    }

    const cameraGroup = stage.querySelector<SVGGElement>("[data-city-camera]");
    const monumentNodes = Array.from(
      stage.querySelectorAll<SVGGElement>("[data-monument]")
    );
    const busNodes = Array.from(stage.querySelectorAll<SVGElement>("[data-bus]"));
    const animRecords = collectAnimRecords(stage);

    let inView = true;
    let rafId = 0;
    let lastTimestamp = 0;
    let programmaticScrollUntil = 0;
    let cameraDirty = true;

    function resetAnimRecords(): void {
      for (const record of animRecords) {
        record.el.removeAttribute("transform");
        record.el.removeAttribute("opacity");
      }
    }

    function stepAnimRecords(dt: number): void {
      for (const record of animRecords) {
        const monumentState = record.monumentEl?.dataset.state;

        if (monumentState === "hidden") {
          continue;
        }

        const isFocused =
          monumentState === "spotlight" ||
          record.monumentEl?.dataset.selected === "true";
        const speedMult = isFocused ? 1 : 0.72;
        record.clock += dt * speedMult;

        if (record.kind === "spin") {
          const angle = record.phase + record.clock * record.speed;
          const matrix = computeIsoSpinMatrix(
            record.cx,
            record.cy,
            record.ux,
            record.uy,
            record.vx,
            record.vy,
            angle
          );

          if (matrix.length > 0) {
            record.el.setAttribute("transform", matrix);
          }
        } else if (record.kind === "osc") {
          const angle = computeOscAngle(
            record.clock,
            record.speed,
            record.amp,
            record.phase
          );
          const matrix = computeIsoSpinMatrix(
            record.cx,
            record.cy,
            record.ux,
            record.uy,
            record.vx,
            record.vy,
            angle
          );

          if (matrix.length > 0) {
            record.el.setAttribute("transform", matrix);
          }
        } else if (record.kind === "slide") {
          const factor = computeSlideFactor(
            record.clock,
            record.speed,
            record.phase,
            record.mode
          );
          const tx = Math.round(record.dx * factor * 100) / 100;
          const ty = Math.round(record.dy * factor * 100) / 100;

          record.el.setAttribute("transform", `translate(${tx} ${ty})`);
        } else if (record.kind === "pulse") {
          const alpha =
            0.71 + 0.29 * Math.sin(record.phase + record.clock * record.speed);
          record.el.setAttribute("opacity", alpha.toFixed(3));
        } else if (record.kind === "blink") {
          const lit =
            Math.sin(record.phase + record.clock * record.speed) >= 0;
          record.el.setAttribute("opacity", lit ? "1" : "0.18");
        }
      }
    }

    function readStickyTopPx(): number {
      if (stickyElement === null) {
        return STICKY_TOP_FALLBACK_PX;
      }

      const raw = window.getComputedStyle(stickyElement).top;
      const parsed = Number.parseFloat(raw);

      return Number.isFinite(parsed) ? parsed : STICKY_TOP_FALLBACK_PX;
    }

    function applyCameraTransform(scale: number, fx: number, fy: number): void {
      if (cameraGroup !== null) {
        const transformValue = formatCameraTransform(
          scale,
          fx,
          fy,
          city.width,
          city.height
        );

        if (transformValue.length === 0) {
          cameraGroup.removeAttribute("transform");
        } else {
          cameraGroup.setAttribute("transform", transformValue);
        }
      }

      readoutText = formatCityReadout(
        activeSlot,
        revealedCount,
        fullCityOverview,
        scale,
        labels
      );
    }

    function applyMonumentAndBusStates(): void {
      const overview = fullCityOverview;
      const count = revealedCount;
      const currentSelected = selectedId;
      const bayFilter = activeBay;

      for (const node of monumentNodes) {
        const id = node.getAttribute("data-monument") ?? "";
        const slot = slotById.get(id);
        const order =
          slot === undefined
            ? Number(node.getAttribute("data-order") ?? "1")
            : slot.plotOrder;

        if (!overview && order > count) {
          node.dataset.state = "hidden";
          node.dataset.selected = "false";
          node.dataset.dimmed = "false";
          continue;
        }

        if (overview) {
          node.dataset.state = "metropolis";
          node.dataset.selected = id === currentSelected ? "true" : "false";
          node.dataset.dimmed =
            bayFilter !== "all" && slot !== undefined && slot.bay !== bayFilter
              ? "true"
              : "false";
          continue;
        }

        node.dataset.dimmed = "false";

        if (id === currentSelected) {
          node.dataset.state = "spotlight";
          node.dataset.selected = "true";
        } else {
          node.dataset.state = "landed";
          node.dataset.selected = "false";
        }
      }

      for (const node of busNodes) {
        const id = node.getAttribute("data-bus") ?? "";
        const slot = slotById.get(id);
        const order = slot === undefined ? 1 : slot.plotOrder;

        if (!overview && order > count) {
          node.dataset.busState = "idle";
        } else if (id === currentSelected) {
          node.dataset.busState = "active";
        } else if (
          overview &&
          bayFilter !== "all" &&
          slot !== undefined &&
          slot.bay !== bayFilter
        ) {
          node.dataset.busState = "idle";
        } else {
          node.dataset.busState = "powered";
        }
      }
    }

    function tickCamera(now: number): void {
      const dt =
        lastTimestamp > 0 ? Math.min((now - lastTimestamp) / 1000, 0.05) : 1 / 60;
      lastTimestamp = now;
      const calm = motionQuery.matches;
      const target = computeCameraTarget(
        activeMonument,
        fullCityOverview,
        city.width,
        city.height
      );

      const movingScale = stepCriticallyDampedSpring(
        scaleSpring,
        target.scale,
        dt,
        11.5,
        calm
      );
      const movingX = stepCriticallyDampedSpring(
        focusXSpring,
        target.focusX,
        dt,
        11.5,
        calm
      );
      const movingY = stepCriticallyDampedSpring(
        focusYSpring,
        target.focusY,
        dt,
        11.5,
        calm
      );

      if (movingScale || movingX || movingY || cameraDirty) {
        applyCameraTransform(scaleSpring.x, focusXSpring.x, focusYSpring.x);
        cameraDirty = false;
      }

      if (calm) {
        resetAnimRecords();
        rafId = 0;

        return;
      }

      if (animRecords.length > 0) {
        stepAnimRecords(dt);
      }

      if (inView && (movingScale || movingX || movingY || animRecords.length > 0)) {
        rafId = window.requestAnimationFrame(tickCamera);
      } else {
        rafId = 0;
      }
    }

    function scheduleCameraLoop(): void {
      applyMonumentAndBusStates();
      cameraDirty = true;
      const target = computeCameraTarget(
        activeMonument,
        fullCityOverview,
        city.width,
        city.height
      );

      if (motionQuery.matches || !inView) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }

        if (motionQuery.matches) {
          resetAnimRecords();
        }

        scaleSpring.x = target.scale;
        scaleSpring.v = 0;
        focusXSpring.x = target.focusX;
        focusXSpring.v = 0;
        focusYSpring.x = target.focusY;
        focusYSpring.v = 0;
        applyCameraTransform(scaleSpring.x, focusXSpring.x, focusYSpring.x);
        cameraDirty = false;

        return;
      }

      if (rafId === 0) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(tickCamera);
      }
    }

    function syncFromWindowScroll(): void {
      if (mode !== "scroll" || motionQuery.matches || trackElement === null) {
        return;
      }

      if (performance.now() < programmaticScrollUntil) {
        return;
      }

      const rect = trackElement.getBoundingClientRect();
      const stickyTopPx = readStickyTopPx();
      const progress = computeTrackScrollProgress(
        rect.top,
        rect.height,
        window.innerHeight,
        stickyTopPx
      );
      const nextStep = stepFromScrollProgress(progress);

      if (nextStep !== activeStep) {
        activeStep = nextStep;

        if (nextStep < CITY_FINALE_STEP) {
          const nextSlot = slotForOrder(nextStep + 1);

          if (nextSlot !== undefined) {
            selectedId = nextSlot.id;
          }

          scrollChapterPillIntoView(String(nextStep));
        } else {
          scrollChapterPillIntoView("finale");
        }

        scheduleCameraLoop();
      }
    }

    function scrollWindowToStep(targetStep: number): void {
      if (trackElement === null || motionQuery.matches || mode !== "scroll") {
        return;
      }

      const rect = trackElement.getBoundingClientRect();
      const stickyTopPx = readStickyTopPx();
      const trackPageTop = window.scrollY + rect.top;
      const pinnedViewport = Math.max(120, window.innerHeight - stickyTopPx);
      const scrollable = Math.max(1, rect.height - pinnedViewport);
      const progress = scrollProgressForStep(targetStep);
      const targetY = Math.max(0, trackPageTop - stickyTopPx + progress * scrollable);

      programmaticScrollUntil = performance.now() + 560;
      window.scrollTo({
        top: targetY,
        behavior: "smooth"
      });
    }

    syncDomCallback = scheduleCameraLoop;
    scrollToStepCallback = scrollWindowToStep;

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];

        if (latest === undefined) {
          return;
        }

        inView = latest.isIntersecting;

        if (inView) {
          syncFromWindowScroll();
          scheduleCameraLoop();
        } else if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: "120px 0px" }
    );

    visibilityObserver.observe(root);

    function handleMotionChange(): void {
      reducedMotion = motionQuery.matches;
      scheduleCameraLoop();
    }

    motionQuery.addEventListener("change", handleMotionChange);
    window.addEventListener("scroll", syncFromWindowScroll, { passive: true });
    window.addEventListener("resize", syncFromWindowScroll, { passive: true });

    syncFromWindowScroll();
    scheduleCameraLoop();

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }

      visibilityObserver.disconnect();
      themeObserver.disconnect();
      motionQuery.removeEventListener("change", handleMotionChange);
      window.removeEventListener("scroll", syncFromWindowScroll);
      window.removeEventListener("resize", syncFromWindowScroll);
      syncDomCallback = null;
      scrollToStepCallback = null;
    };
  });
</script>

<div class="kx-city-explorer" bind:this={rootElement}>
  <p class="kx-sr-only" aria-live="polite">{liveAnnouncement}</p>

  <div
    class="kx-city-track"
    data-tall={isTrackTall ? "true" : "false"}
    bind:this={trackElement}
  >
    <div class="kx-city-sticky" bind:this={stickyElement}>
      <div class="kx-city-topbar">
        <div
          class="kx-city-bays"
          role="group"
          aria-label={labels.filterLabel}
        >
          {#each tabs as tab (tab.id)}
            <button
              type="button"
              class="kx-city-bay-btn"
              aria-pressed={activeBay === tab.id}
              onclick={(event) => selectBay(tab.id, event.currentTarget)}
            >
              <span class="kx-city-bay-code">{tab.code}</span>
              <span>{tab.label}</span>
              <span class="kx-city-bay-count">{tab.count}</span>
            </button>
          {/each}
        </div>

        <div class="kx-city-mode-cluster">
          <span
            class="kx-city-step-badge"
            data-finale={fullCityOverview ? "true" : "false"}
          >
            <span class="kx-city-step-dot" aria-hidden="true"></span>
            <span>{stepBadgeText}</span>
          </span>

          <button
            type="button"
            class="kx-city-mode-btn"
            aria-pressed={mode === "panorama"}
            onclick={toggleCityMode}
          >
            <span>{mode === "panorama" ? labels.modeScrollTour : labels.modeFullCity}</span>
          </button>
        </div>
      </div>

      <div class="kx-city-workspace">
        <div class="kx-city-stage-col">
          <div class="iso kx-city-plate" data-theme={theme}>
            <div class="kx-city-bar kx-city-bar-top" aria-hidden="true">
              <span class="kx-city-corner-tl">
                {#if fullCityOverview}
                  {labels.finaleBadge} · {CITY_MONUMENT_COUNT}/{CITY_MONUMENT_COUNT}
                {:else}
                  {labels.figPrefix} {activeSlot.gridCoord} · {activeSlot.slotUnit}
                {/if}
              </span>
              <span class="kx-city-corner-tr">
                {#if fullCityOverview}
                  {city.totalPartCount} {labels.partsCountLabel} · {activeSlot.gridCoord} {activeSlot.repoSlug}
                {:else}
                  {activeSlot.modelCode} · {activeSlot.repoSlug}
                {/if}
              </span>
            </div>

            <div
              class="kx-city-stage"
              bind:this={stageElement}
              tabindex="0"
              role="slider"
              aria-label={labels.benchRegion}
              aria-valuemin={1}
              aria-valuemax={CITY_TOTAL_STEPS}
              aria-valuenow={fullCityOverview ? CITY_TOTAL_STEPS : activeStep + 1}
              aria-valuetext={accessibleStageValue}
              onclick={handleStageClick}
              onpointermove={handleStagePointerMove}
              onkeydown={handleStageKeydown}
            >
              {@html city.svg}
            </div>

            <div class="kx-city-bar kx-city-bar-bot" aria-hidden="true">
              <span class="kx-city-corner-bl">
                {fullCityOverview ? labels.hintFull : labels.hintScroll}
              </span>
              <span class="kx-city-corner-br" data-readout>
                {displayReadout}
              </span>
            </div>
          </div>

          <div class="kx-city-chapter-bar">
            <div class="kx-city-nav-btns">
              <button
                type="button"
                class="kx-city-icon-btn"
                aria-label={labels.prevSlot}
                onclick={() => stepChapter(-1)}
              >
                <span aria-hidden="true">←</span>
              </button>

              <button
                type="button"
                class="kx-city-icon-btn"
                aria-label={labels.nextSlot}
                onclick={() => stepChapter(1)}
              >
                <span aria-hidden="true">→</span>
              </button>
            </div>

            <div
              class="kx-city-plot-strip"
              role="group"
              aria-label={labels.rackHeading}
              bind:this={chapterStripElement}
            >
              {#each orderedSlots as slot (slot.id)}
                <button
                  type="button"
                  class="kx-city-plot-pill"
                  data-chapter-key={String(slot.plotOrder - 1)}
                  data-built={slot.plotOrder <= revealedCount ? "true" : "false"}
                  aria-pressed={!fullCityOverview && activeSlot.id === slot.id}
                  aria-label={`${padTwo(slot.plotOrder)} ${slot.gridCoord} ${slot.name}`}
                  onclick={() => {
                    if (mode === "panorama" || reducedMotion) {
                      selectMonumentDirect(slot.id, true);
                    } else {
                      jumpToStep(slot.plotOrder - 1, true);
                    }
                  }}
                >
                  <span class="kx-city-plot-num">{padTwo(slot.plotOrder)}</span>
                  <span class="kx-city-plot-grid">{slot.gridCoord}</span>
                </button>
              {/each}

              <button
                type="button"
                class="kx-city-plot-pill kx-city-plot-finale"
                data-chapter-key="finale"
                aria-pressed={fullCityOverview}
                aria-label={labels.jumpFinale}
                onclick={() => jumpToStep(CITY_FINALE_STEP, true)}
              >
                <span class="kx-city-plot-num">20</span>
                <span class="kx-city-plot-grid">★</span>
              </button>
            </div>

            <div class="kx-city-legend" aria-hidden="true">
              <span class="kx-city-key">
                <span class="kx-city-swatch kx-city-swatch-deck"></span>
                <span>{labels.legendChassis}</span>
              </span>
              <span class="kx-city-key">
                <span class="kx-city-swatch kx-city-swatch-lit"></span>
                <span>{labels.legendActuator}</span>
              </span>
              <span class="kx-city-key">
                <span class="kx-city-swatch kx-city-swatch-bus"></span>
                <span>{labels.legendBus}</span>
              </span>
            </div>
          </div>
        </div>

        <aside class="kx-city-hud">
          {#if fullCityOverview}
            <div class="kx-city-finale-banner">
              <p class="kx-city-finale-kicker">
                <span class="kx-city-finale-dot" aria-hidden="true"></span>
                <span>{formatStepCounter(CITY_FINALE_STEP)} · {labels.finaleBadge}</span>
              </p>
              <h3 class="kx-city-finale-title">{labels.finaleTitle}</h3>
              <p class="kx-city-finale-sub">{labels.finaleSubtitle}</p>
            </div>
          {/if}

          <article class="kx-city-datasheet">
            <header class="kx-city-ds-head">
              <div class="kx-city-ds-titles">
                <div class="kx-city-ds-meta-row">
                  <span class="kx-city-plot-tag">
                    {labels.figPrefix} {activeSlot.gridCoord} · #{padTwo(activeSlot.plotOrder)}
                  </span>
                  <span
                    class="kx-city-live-pill"
                    data-live={activeSlot.deployed ? "true" : "false"}
                  >
                    <span class="kx-city-live-dot" aria-hidden="true"></span>
                    <span>{activeSlot.deployed ? labels.statusLive : labels.statusStaged}</span>
                  </span>
                </div>

                <h3 class="kx-city-ds-title">{activeSlot.hardwareTitle}</h3>

                <p class="kx-city-ds-stack">
                  <span>{activeSlot.bayLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeSlot.languageName} / {activeSlot.frameworkName}</span>
                </p>
              </div>

              <div class="kx-city-ds-badges" aria-hidden="true">
                <span class="kx-city-logo-tile">
                  {#if activeSlot.languageLogoUrl}
                    <img
                      src={activeSlot.languageLogoUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  {:else}
                    <span class="kx-city-mono">{monogram(activeSlot.languageName)}</span>
                  {/if}
                </span>

                {#if activeSlot.frameworkLogoUrl}
                  <span class="kx-city-logo-tile">
                    <img
                      src={activeSlot.frameworkLogoUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                {/if}
              </div>
            </header>

            <p class="kx-city-ds-mech">{activeSlot.mechanismNote}</p>
            <p class="kx-city-ds-owns">{activeSlot.owns}</p>

            <dl class="kx-city-specs">
              <div class="kx-city-spec-cell">
                <dt>{labels.specRelease}</dt>
                <dd>{activeSlot.releaseTag}</dd>
              </div>
              <div class="kx-city-spec-cell">
                <dt>{labels.specGrpc}</dt>
                <dd>{activeSlot.grpcServed}</dd>
              </div>
              <div class="kx-city-spec-cell">
                <dt>{labels.specHttp}</dt>
                <dd>{activeSlot.httpRoutes}</dd>
              </div>
              <div class="kx-city-spec-cell">
                <dt>{labels.specOutbound}</dt>
                <dd>{activeSlot.outboundCalls}</dd>
              </div>
              <div class="kx-city-spec-cell kx-city-spec-wide">
                <dt>{labels.specStores}</dt>
                <dd>
                  {activeSlot.stores.length > 0
                    ? activeSlot.stores.join(" · ")
                    : labels.specStateless}
                </dd>
              </div>
            </dl>

            <footer class="kx-city-ds-foot">
              <a
                class="kx-city-link kx-city-link-primary"
                href={activeSlot.docHref}
                aria-label={`${labels.docsLink} — ${activeSlot.name}`}
              >
                <span>{labels.docsLink}</span>
                <span aria-hidden="true">→</span>
              </a>

              <a
                class="kx-city-link"
                href={activeSlot.repository}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${labels.sourceLink} — ${activeSlot.repoSlug}`}
              >
                <span>{labels.sourceLink}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </footer>
          </article>
        </aside>
      </div>
    </div>
  </div>
</div>

<style>
  .kx-sr-only {
    position: absolute;
    clip-path: inset(50%);
    overflow: hidden;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    border: 0;
    white-space: nowrap;
  }

  .kx-city-explorer {
    inline-size: 100%;
    max-inline-size: 100%;
    min-inline-size: 0;
  }

  .kx-city-track {
    position: relative;
    inline-size: 100%;
    max-inline-size: 100%;
    min-inline-size: 0;
  }

  .kx-city-track[data-tall="true"] {
    min-block-size: 680vh;
  }

  .kx-city-sticky {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    min-inline-size: 0;
  }

  .kx-city-track[data-tall="true"] .kx-city-sticky {
    position: sticky;
    top: 4rem;
    z-index: 4;
  }

  .kx-city-topbar {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.45rem;
    min-inline-size: 0;
  }

  .kx-city-bays {
    display: flex;
    flex: 1 1 auto;
    flex-wrap: nowrap;
    gap: 0.32rem;
    min-inline-size: 0;
    max-inline-size: 100%;
    overflow-x: auto;
    scrollbar-width: none;
    scroll-snap-type: inline proximity;
  }

  .kx-city-bays::-webkit-scrollbar {
    display: none;
  }

  .kx-city-bay-btn {
    flex: none;
    scroll-snap-align: start;
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    min-block-size: 44px;
    padding: 0 0.52rem;
    border: 1px solid var(--kx-land-border-strong);
    border-radius: 6px;
    background: var(--kx-land-card-bg);
    color: var(--sl-color-gray-2);
    font-family: var(--sl-font-mono);
    font-size: 0.68rem;
    cursor: pointer;
    transition:
      border-color 0.16s ease,
      color 0.16s ease,
      background-color 0.16s ease;
  }

  .kx-city-bay-btn:hover {
    border-color: var(--sl-color-accent);
    color: var(--sl-color-white);
  }

  .kx-city-bay-btn[aria-pressed="true"] {
    border-color: var(--sl-color-accent);
    background: var(--kx-land-node-active);
    color: var(--sl-color-white);
  }

  .kx-city-bay-code {
    color: var(--sl-color-accent);
    font-weight: 600;
    letter-spacing: 0.05em;
  }

  .kx-city-bay-count {
    padding: 0.08rem 0.34rem;
    border-radius: 3px;
    background: var(--kx-land-surface-elevated);
    color: var(--sl-color-gray-3);
    font-size: 0.68rem;
  }

  .kx-city-bay-btn[aria-pressed="true"] .kx-city-bay-count {
    color: var(--sl-color-accent);
  }

  .kx-city-mode-cluster {
    display: flex;
    flex: 0 0 auto;
    flex-wrap: nowrap;
    align-items: center;
    gap: 0.4rem;
    min-inline-size: 0;
  }

  .kx-city-step-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.36rem;
    min-block-size: 36px;
    padding: 0 0.56rem;
    border: 1px dashed var(--kx-land-border-strong);
    border-radius: 6px;
    background: var(--kx-land-surface-elevated);
    color: var(--sl-color-gray-1);
    font-family: var(--sl-font-mono);
    font-size: 0.67rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .kx-city-step-badge[data-finale="true"] {
    border-style: solid;
    border-color: var(--sl-color-accent);
    background: var(--kx-land-node-active);
    color: var(--sl-color-white);
  }

  .kx-city-step-dot {
    inline-size: 7px;
    block-size: 7px;
    border-radius: 50%;
    background: var(--sl-color-accent);
    box-shadow: 0 0 8px var(--sl-color-accent);
  }

  .kx-city-mode-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-block-size: 44px;
    padding: 0 0.72rem;
    border: 1px solid var(--sl-color-accent);
    border-radius: 6px;
    background: var(--kx-land-node-active);
    color: var(--sl-color-white);
    font-family: var(--sl-font-mono);
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.03em;
    cursor: pointer;
    white-space: nowrap;
    transition:
      background-color 0.16s ease,
      border-color 0.16s ease,
      color 0.16s ease;
  }

  .kx-city-mode-btn:hover {
    background: var(--sl-color-accent);
    color: #131210;
  }

  :global(html[data-theme="light"]) .kx-city-mode-btn:hover {
    color: #ffffff;
  }

  .kx-city-workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 23.5rem;
    gap: 0.8rem;
    align-items: start;
    min-inline-size: 0;
  }

  .kx-city-stage-col {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    min-inline-size: 0;
  }

  .kx-city-plate {
    position: relative;
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
    border: 1px solid var(--kx-land-border-strong);
    border-radius: var(--kx-land-radius-lg);
    background: var(--anatomy-card);
    box-shadow: var(--kx-land-card-shadow);
    overflow: hidden;
  }

  .kx-city-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    padding: 0.38rem 0.78rem;
    font-family: var(--sl-font-mono);
    font-size: 0.66rem;
    line-height: 1.2;
    letter-spacing: 0.05em;
    color: var(--anatomy-muted);
    background: color-mix(in srgb, var(--anatomy-card) 92%, var(--anatomy-face));
    min-inline-size: 0;
  }

  .kx-city-bar-top {
    border-bottom: 1px dashed var(--kx-land-border);
    text-transform: uppercase;
  }

  .kx-city-bar-bot {
    border-top: 1px dashed var(--kx-land-border);
  }

  .kx-city-corner-tl {
    flex: 0 0 auto;
    color: var(--anatomy-strong);
    font-weight: 600;
    white-space: nowrap;
  }

  .kx-city-corner-tr {
    flex: 1 1 auto;
    min-inline-size: 0;
    text-align: right;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .kx-city-corner-bl {
    flex: 1 1 auto;
    min-inline-size: 0;
    max-inline-size: 100%;
    text-transform: uppercase;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .kx-city-corner-br {
    flex: 0 0 auto;
    max-inline-size: 100%;
    color: var(--anatomy-text);
    font-variant-numeric: tabular-nums;
    text-align: right;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .kx-city-stage {
    position: relative;
    inline-size: 100%;
    min-inline-size: 0;
    overflow: hidden;
    touch-action: pan-y;
    outline: none;
  }

  .kx-city-stage:focus-visible {
    box-shadow: inset 0 0 0 2px var(--sl-color-accent);
  }

  .kx-city-chapter-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    min-inline-size: 0;
  }

  .kx-city-nav-btns {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    flex: none;
  }

  .kx-city-icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: 44px;
    min-block-size: 44px;
    padding: 0;
    border: 1px solid var(--kx-land-border-strong);
    border-radius: 6px;
    background: var(--kx-land-card-bg);
    color: var(--sl-color-gray-1);
    font-family: var(--sl-font-mono);
    font-size: var(--sl-text-sm);
    cursor: pointer;
    transition:
      border-color 0.15s ease,
      color 0.15s ease,
      background-color 0.15s ease;
  }

  .kx-city-icon-btn:hover {
    border-color: var(--sl-color-accent);
    color: var(--sl-color-white);
  }

  .kx-city-plot-strip {
    display: flex;
    flex: 1 1 16rem;
    flex-wrap: nowrap;
    align-items: center;
    gap: 0.3rem;
    min-inline-size: 0;
    max-inline-size: 100%;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .kx-city-plot-strip::-webkit-scrollbar {
    display: none;
  }

  .kx-city-plot-pill {
    flex: none;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.08rem;
    min-inline-size: 44px;
    min-block-size: 44px;
    padding: 0.15rem 0.38rem;
    border: 1px solid var(--kx-land-border);
    border-radius: 6px;
    background: var(--kx-land-card-bg);
    color: var(--sl-color-gray-3);
    font-family: var(--sl-font-mono);
    line-height: 1;
    cursor: pointer;
    transition:
      border-color 0.15s ease,
      color 0.15s ease,
      background-color 0.15s ease;
  }

  .kx-city-plot-pill[data-built="true"] {
    border-color: var(--kx-land-border-strong);
    color: var(--sl-color-gray-2);
  }

  .kx-city-plot-pill:hover {
    border-color: var(--sl-color-accent);
    color: var(--sl-color-white);
  }

  .kx-city-plot-pill[aria-pressed="true"] {
    border-color: var(--sl-color-accent);
    background: var(--kx-land-node-active);
    color: var(--sl-color-white);
  }

  .kx-city-plot-finale {
    border-color: color-mix(in srgb, var(--sl-color-accent) 55%, var(--kx-land-border-strong));
    color: var(--sl-color-accent);
  }

  .kx-city-plot-num {
    font-size: 0.62rem;
    font-variant-numeric: tabular-nums;
    opacity: 0.85;
  }

  .kx-city-plot-grid {
    font-size: 0.68rem;
    font-weight: 600;
  }

  .kx-city-legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
    font-family: var(--sl-font-mono);
    font-size: 0.68rem;
    color: var(--sl-color-gray-3);
  }

  .kx-city-key {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    white-space: nowrap;
  }

  .kx-city-swatch {
    inline-size: 10px;
    block-size: 10px;
    border-radius: 2px;
    flex: none;
  }

  .kx-city-swatch-deck {
    background: #22332c;
    border: 1px solid #536c62;
  }

  .kx-city-swatch-lit {
    background: var(--sl-color-accent);
  }

  .kx-city-swatch-bus {
    background: transparent;
    border: 1.5px solid var(--sl-color-accent);
  }

  .kx-city-hud {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    min-inline-size: 0;
  }

  .kx-city-finale-banner {
    display: flex;
    flex-direction: column;
    gap: 0.16rem;
    padding: 0.52rem 0.78rem;
    border: 1px solid var(--sl-color-accent);
    border-radius: var(--kx-land-radius);
    background: var(--kx-land-node-active);
  }

  .kx-city-finale-kicker {
    display: inline-flex;
    align-items: center;
    gap: 0.36rem;
    margin: 0;
    color: var(--sl-color-accent);
    font-family: var(--sl-font-mono);
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .kx-city-finale-dot {
    inline-size: 6px;
    block-size: 6px;
    border-radius: 50%;
    background: var(--sl-color-accent);
  }

  .kx-city-finale-title {
    margin: 0;
    color: var(--sl-color-white);
    font-size: 0.88rem;
    font-weight: 600;
    line-height: 1.22;
  }

  .kx-city-finale-sub {
    margin: 0;
    color: var(--sl-color-gray-2);
    font-size: 0.73rem;
    line-height: 1.38;
  }

  .kx-city-datasheet {
    display: flex;
    flex-direction: column;
    gap: 0.48rem;
    padding: 0.72rem 0.86rem;
    border: 1px solid var(--kx-land-border-strong);
    border-radius: var(--kx-land-radius-lg);
    background: var(--kx-land-card-bg);
    box-shadow: var(--kx-land-card-shadow);
    min-inline-size: 0;
  }

  .kx-city-ds-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.65rem;
    min-inline-size: 0;
  }

  .kx-city-ds-titles {
    display: flex;
    flex-direction: column;
    gap: 0.28rem;
    min-inline-size: 0;
  }

  .kx-city-ds-meta-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
  }

  .kx-city-plot-tag {
    color: var(--sl-color-accent);
    font-family: var(--sl-font-mono);
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .kx-city-live-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.1rem 0.42rem;
    border: 1px solid var(--kx-land-border-strong);
    border-radius: 4px;
    font-family: var(--sl-font-mono);
    font-size: 0.64rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    color: var(--sl-color-gray-2);
  }

  .kx-city-live-dot {
    inline-size: 6px;
    block-size: 6px;
    border-radius: 50%;
    background: var(--sl-color-gray-3);
  }

  .kx-city-live-pill[data-live="true"] .kx-city-live-dot {
    background: #30a46c;
  }

  .kx-city-ds-title {
    margin: 0;
    color: var(--sl-color-white);
    font-size: 0.96rem;
    font-weight: 600;
    line-height: 1.22;
    overflow-wrap: break-word;
  }

  .kx-city-ds-stack {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.3rem;
    margin: 0;
    color: var(--sl-color-gray-3);
    font-family: var(--sl-font-mono);
    font-size: 0.68rem;
  }

  .kx-city-ds-badges {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    flex: none;
  }

  .kx-city-logo-tile {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 30px;
    block-size: 30px;
    border: 1px solid var(--kx-land-border-strong);
    border-radius: 6px;
    background: var(--kx-land-surface-elevated);
  }

  .kx-city-logo-tile img {
    inline-size: 17px;
    block-size: 17px;
    display: block;
  }

  .kx-city-mono {
    color: var(--sl-color-gray-1);
    font-family: var(--sl-font-mono);
    font-size: 0.66rem;
    font-weight: 600;
  }

  .kx-city-ds-mech {
    margin: 0;
    color: var(--sl-color-gray-1);
    font-size: 0.78rem;
    line-height: 1.44;
  }

  .kx-city-ds-owns {
    margin: 0;
    padding-top: 0.38rem;
    border-top: 1px dashed var(--kx-land-border);
    color: var(--sl-color-gray-3);
    font-size: 0.74rem;
    line-height: 1.4;
  }

  .kx-city-specs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.34rem;
    margin: 0;
  }

  .kx-city-spec-cell {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    padding: 0.32rem 0.48rem;
    border: 1px solid var(--kx-land-border);
    border-radius: 6px;
    background: var(--kx-land-surface-elevated);
    min-inline-size: 0;
  }

  .kx-city-spec-wide {
    grid-column: 1 / -1;
  }

  .kx-city-spec-cell dt {
    margin: 0;
    color: var(--sl-color-gray-3);
    font-family: var(--sl-font-mono);
    font-size: 0.61rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .kx-city-spec-cell dd {
    margin: 0;
    color: var(--sl-color-white);
    font-family: var(--sl-font-mono);
    font-size: 0.73rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .kx-city-ds-foot {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    padding-top: 0.15rem;
  }

  .kx-city-link {
    flex: 1 1 8.5rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.38rem;
    min-block-size: 44px;
    padding: 0 0.75rem;
    border: 1px solid var(--kx-land-border-strong);
    border-radius: 6px;
    background: var(--kx-land-surface-elevated);
    color: var(--sl-color-white);
    font-family: var(--sl-font-mono);
    font-size: var(--sl-text-2xs);
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
    transition:
      border-color 0.16s ease,
      background-color 0.16s ease,
      color 0.16s ease;
  }

  .kx-city-link:hover {
    border-color: var(--sl-color-accent);
    color: var(--sl-color-accent);
  }

  .kx-city-link-primary {
    border-color: var(--sl-color-accent);
    background: var(--kx-land-node-active);
    color: var(--sl-color-white);
  }

  .kx-city-link-primary:hover {
    background: var(--sl-color-accent);
    color: #131210;
  }

  :global(html[data-theme="light"]) .kx-city-link-primary:hover {
    color: #ffffff;
  }

  @media (max-width: 1120px) {
    .kx-city-topbar {
      flex-wrap: wrap;
    }

    .kx-city-mode-cluster {
      flex-wrap: wrap;
    }
  }

  @media (max-width: 1040px) {
    .kx-city-workspace {
      grid-template-columns: minmax(0, 1fr);
    }

    .kx-city-track[data-tall="true"] {
      min-block-size: 560vh;
    }
  }

  @media (max-width: 640px) {
    .kx-city-bar {
      padding: 0.34rem 0.62rem;
      font-size: 0.62rem;
    }

    .kx-city-bar-bot {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.18rem;
    }

    .kx-city-corner-bl {
      inline-size: 100%;
    }

    .kx-city-corner-br {
      text-align: left;
      inline-size: 100%;
    }

    .kx-city-legend {
      display: none;
    }

    .kx-city-datasheet {
      padding: 0.68rem 0.78rem;
      gap: 0.46rem;
    }

    .kx-city-ds-owns {
      display: none;
    }
  }
</style>
