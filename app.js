(function () {
  "use strict";

  var cfg = window.LAB_CONFIG || {};

  // 1. Hydrate lab identity from site-config.js
  function applyConfig() {
    var nodes = document.querySelectorAll("[data-config]");
    nodes.forEach(function (el) {
      var key = el.getAttribute("data-config");
      if (key && cfg[key]) {
        el.textContent = cfg[key];
      }
    });

    if (cfg.labName) {
      document.title = cfg.labName + " — Procedural 3D & Deterministic Visual QA Systems";
    }

    if (cfg.githubOrg) {
      var orgUrl = "https://github.com/" + cfg.githubOrg;
      document.querySelectorAll("[data-github-org]").forEach(function (link) {
        link.setAttribute("href", orgUrl);
      });
    }

    if (cfg.repositories && cfg.githubOrg) {
      Object.keys(cfg.repositories).forEach(function (key) {
        var slug = cfg.repositories[key];
        document.querySelectorAll('[data-repo-name="' + key + '"]').forEach(function (el) {
          el.textContent = slug;
        });
        document.querySelectorAll('[data-repo-link="' + key + '"]').forEach(function (link) {
          link.setAttribute("href", "https://github.com/" + cfg.githubOrg + "/" + slug);
        });
      });
    }

    var orgSlug = cfg.githubOrg || "renderloop-lab";
    var harnessSlug = (cfg.repositories && cfg.repositories.harness) || "frame-qa-harness";
    document.querySelectorAll("[data-repo-issues]").forEach(function (link) {
      link.setAttribute("href", "https://github.com/" + orgSlug + "/" + harnessSlug + "/issues");
    });

    var contactLabel = document.getElementById("contact-channel-label");
    var copyBtn = document.getElementById("copy-email-btn");
    var issuesBtn = document.getElementById("secondary-contact-btn");

    if (cfg.contactEmail) {
      if (contactLabel) contactLabel.textContent = "DIRECT CONTACT";
      document.querySelectorAll("[data-contact-email]").forEach(function (el) {
        el.textContent = cfg.contactEmail;
        el.setAttribute("href", "mailto:" + cfg.contactEmail);
        el.removeAttribute("target");
      });
      if (copyBtn) copyBtn.hidden = false;
      if (issuesBtn) issuesBtn.hidden = true;
    } else {
      if (contactLabel) contactLabel.textContent = "RESEARCH REPOSITORIES";
      document.querySelectorAll("[data-contact-email]").forEach(function (el) {
        el.textContent = "github.com/" + orgSlug;
        el.setAttribute("href", "https://github.com/" + orgSlug);
        el.setAttribute("target", "_blank");
      });
      if (copyBtn) copyBtn.hidden = true;
      if (issuesBtn) issuesBtn.hidden = false;
    }
  }

  // 2. Interactive 5-stage verification loop data
  var STAGES = {
    spec: {
      code: "STAGE 01 // SCENE SPEC",
      gate: "GATE: SCHEMA + TIMELINE LOCK",
      heading: "Declarative Shot & Constraint Manifest",
      summary:
        "Compiles scene topology, camera frustum bounds, asset references, target FPS, and per-shot duration contracts into a versioned JSON/USD manifest before any rendering code executes.",
      checks: [
        "Strict integer-frame timeline quantization (zero fractional frame drift)",
        "Asset path, resolution, and color-space integrity validation",
        "Title-safe and HUD exclusion bounding-box declarations"
      ],
      filename: "manifest.contract.json",
      trace: {
        stage: "01_scene_spec",
        fps: 24,
        resolution: [1920, 1080],
        total_frames: 720,
        invariants: {
          integer_frame_lock: true,
          safe_area_margin_px: { x: 96, y: 54 },
          max_black_frames: 0
        },
        status: "READY_FOR_SYNTHESIS"
      }
    },
    synth: {
      code: "STAGE 02 // CODE SYNTHESIS",
      gate: "GATE: STATIC + GRAPH VALIDATION",
      heading: "Programmatic Scene & Shader Generation",
      summary:
        "Autonomous coding agents author or patch Blender/USD Python builders, WebGL/Three.js render modules, and timeline scripts while preserving single-source-of-truth parity with the manifest.",
      checks: [
        "Syntax, shader compilation, and deterministic seed lock checks",
        "Scene-graph diff verifies unmodified shots stay byte-stable",
        "Explicit camera rig and coordinate-space boundary assertions"
      ],
      filename: "synthesis.diff.json",
      trace: {
        stage: "02_code_synthesis",
        iteration: 4,
        modified_shots: ["shot_03", "shot_04"],
        scene_graph_diff: {
          camera_rig_drift_mm: 0.0,
          shader_compile_errors: 0,
          unintended_shot_mutations: 0
        },
        status: "BUILD_CLEAN"
      }
    },
    render: {
      code: "STAGE 03 // HEADLESS RENDER",
      gate: "GATE: FRAME INTEGRITY",
      heading: "Deterministic Headless Render Execution",
      summary:
        "Executes headless rendering passes (RGBA PNG/EXR sequences, ProRes/MP4 previews, and transparent graphic layers) with strict exit-code capture, runtime telemetry, and frame-count verification.",
      checks: [
        "Exact output frame count matches manifest total_frames",
        "Zero dropped frames, NaN shader pixels, or timeout truncation",
        "Separated visual stems (clean plate + alpha overlay + audio)"
      ],
      filename: "render.telemetry.json",
      trace: {
        stage: "03_headless_render",
        engine: "blender_cycles_headless",
        expected_frames: 720,
        rendered_frames: 720,
        nan_pixel_frames: 0,
        alpha_matte_pass: "PASS",
        status: "RENDER_COMPLETE"
      }
    },
    qa: {
      code: "STAGE 04 // FRAME-LEVEL QA",
      gate: "GATE: VISUAL + CONTINUITY AUDIT",
      heading: "Automated Perceptual & Geometric Inspection",
      summary:
        "Runs forensic frame sampling across cut boundaries, motion peaks, and text overlays to detect black frames, edge clipping, occlusion conflicts, and cross-shot framing drift.",
      checks: [
        "Cut-boundary 3-frame inspection for flash frames and black gaps",
        "Bounding-box overlap check between typography and foreground subjects",
        "Temporal SSIM and luminance continuity across sequential shots"
      ],
      filename: "qa.report.json",
      trace: {
        stage: "04_frame_qa",
        black_frames: 0,
        flash_frame_warnings: 0,
        safe_zone_violations: [
          { shot: "shot_04", frame: 412, element: "lower_third_label", overflow_px: 14 }
        ],
        continuity_status: "NEEDS_REPAIR"
      }
    },
    repair: {
      code: "STAGE 05 // TRACE & REPAIR",
      gate: "GATE: CONVERGENCE OR ESCALATION",
      heading: "Targeted Patch Feedback & Failure Logging",
      summary:
        "Converts failed QA gates into bounded, frame-indexed repair packets fed back into Stage 02. Logs non-convergent trajectories and safety/resource boundaries for long-horizon evaluation.",
      checks: [
        "Minimal-scope patch instruction anchored to exact frame & asset ID",
        "Regression guard ensures prior passing shots remain green",
        "Exports full multi-step failure trace when cyclic drift is detected"
      ],
      filename: "repair.packet.json",
      trace: {
        stage: "05_trace_repair",
        target_shot: "shot_04",
        action: "clamped_safe_margin_patch",
        prior_passes_preserved: true,
        next_stage: "02_code_synthesis",
        cycle_guard: "1/5_retries"
      }
    }
  };

  function bindPipelineTabs() {
    var buttons = Array.prototype.slice.call(document.querySelectorAll(".stage-btn"));
    var codeEl = document.getElementById("stage-code");
    var gateEl = document.getElementById("stage-gate");
    var headingEl = document.getElementById("stage-heading");
    var summaryEl = document.getElementById("stage-summary");
    var checksEl = document.getElementById("stage-checks");
    var fileEl = document.getElementById("trace-filename");
    var traceEl = document.getElementById("stage-trace");

    function renderStage(key) {
      var data = STAGES[key];
      if (!data) return;

      buttons.forEach(function (btn) {
        var active = btn.getAttribute("data-stage") === key;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });

      codeEl.textContent = data.code;
      gateEl.textContent = data.gate;
      headingEl.textContent = data.heading;
      summaryEl.textContent = data.summary;
      fileEl.textContent = data.filename;
      traceEl.textContent = JSON.stringify(data.trace, null, 2);

      checksEl.innerHTML = "";
      data.checks.forEach(function (item) {
        var li = document.createElement("li");
        li.textContent = item;
        checksEl.appendChild(li);
      });
    }

    buttons.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        renderStage(btn.getAttribute("data-stage"));
      });
      btn.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          var next = buttons[(idx + 1) % buttons.length];
          next.focus();
          renderStage(next.getAttribute("data-stage"));
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          var prev = buttons[(idx - 1 + buttons.length) % buttons.length];
          prev.focus();
          renderStage(prev.getAttribute("data-stage"));
        }
      });
    });
  }

  // 3. Copy email button
  function bindCopyEmail() {
    var btn = document.getElementById("copy-email-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var email = cfg.contactEmail || "research@renderloop-lab.org";
      var done = function () {
        var prev = btn.textContent;
        btn.textContent = "Email Copied";
        setTimeout(function () {
          btn.textContent = prev;
        }, 1800);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(function () {
          window.location.href = "mailto:" + email;
        });
      } else {
        window.location.href = "mailto:" + email;
      }
    });
  }

  applyConfig();
  bindPipelineTabs();
  bindCopyEmail();
})();
