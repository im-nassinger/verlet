import { World } from '../src/index.ts';
import { CanvasRenderer } from './CanvasRenderer.ts';
import type { Drawable } from './Drawable.ts';
import { PointerDrag } from './PointerDrag.ts';
import type { Scene } from './Scene.ts';
import { SCENES } from './scenes/index.ts';

const FIXED_STEP_SECONDS = 1 / 60;
const MAX_STEPS_PER_FRAME = 4;
const DEFAULT_DAMPING = 0.01;

const canvas = document.querySelector<HTMLCanvasElement>('#stage')!;
const sceneButtons = document.querySelector<HTMLElement>('#scenes')!;
const statsLine = document.querySelector<HTMLElement>('#stats')!;
const context = canvas.getContext('2d')!;

const world = new World({ iterations: 10 });
const renderer = new CanvasRenderer(context);
const pointerDrag = new PointerDrag(canvas, world);

let currentScene = SCENES[0];
let drawables: Drawable[] = [];
let width = 0;
let height = 0;
let elapsedSeconds = 0;
let unsimulatedSeconds = 0;
let lastFrameMs = performance.now();

function resizeCanvas() {
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    world.bounds = { width, height };
}

function loadScene(scene: Scene) {
    pointerDrag.release();
    world.clear();
    world.damping = DEFAULT_DAMPING;
    currentScene = scene;
    elapsedSeconds = 0;
    drawables = scene.build(world, width, height);
    renderSceneButtons();
}

function renderSceneButtons() {
    sceneButtons.replaceChildren();

    for (const scene of SCENES) {
        const button = document.createElement('button');
        button.textContent = scene.name;
        button.classList.toggle('active', scene === currentScene);
        button.addEventListener('click', () => loadScene(scene));
        sceneButtons.append(button);
    }
}

function recordTrails() {
    for (const drawable of drawables) {
        drawable.trail?.record();
    }
}

function simulate(frameSeconds: number) {
    unsimulatedSeconds += frameSeconds;
    let stepsThisFrame = 0;

    while (unsimulatedSeconds >= FIXED_STEP_SECONDS && stepsThisFrame < MAX_STEPS_PER_FRAME) {
        currentScene.update?.(world, elapsedSeconds);
        pointerDrag.update();
        world.step(FIXED_STEP_SECONDS);
        recordTrails();

        elapsedSeconds += FIXED_STEP_SECONDS;
        unsimulatedSeconds -= FIXED_STEP_SECONDS;
        stepsThisFrame++;
    }

    // After a stall (a background tab), drop the backlog instead of fast-forwarding.
    if (stepsThisFrame === MAX_STEPS_PER_FRAME) {
        unsimulatedSeconds = 0;
    }
}

function frame(nowMs: number) {
    const frameSeconds = (nowMs - lastFrameMs) / 1000;
    lastFrameMs = nowMs;

    simulate(frameSeconds);
    renderer.draw(world, drawables, pointerDrag.point);
    statsLine.textContent = `${world.points.length} points, ${world.sticks.length} sticks`;

    requestAnimationFrame(frame);
}

window.addEventListener('resize', () => {
    resizeCanvas();
    loadScene(currentScene);
});

resizeCanvas();
loadScene(currentScene);
requestAnimationFrame(frame);
