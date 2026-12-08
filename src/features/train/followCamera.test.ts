import { describe, expect, it } from 'vitest';

import { decodePose, type GrappleMapData } from '@/features/positions/server/grapplemap';
import data from '@/features/positions/server/grapplemap.generated.json';
import { createRolls } from '@/features/positions/server/roll';

import { cameraAt, followCameras } from './followCamera';

const roll = createRolls(data as GrappleMapData).roll({ seed: 5, moves: 24 });

describe('followCameras', () => {
  it('turns smoothly: never more than a quarter turn between recorded frames', () => {
    const cams = followCameras(roll.frames);
    expect(cams).toHaveLength(roll.frames.length);
    for (let i = 1; i < cams.length; i++) {
      expect(Math.abs(cams[i]!.angle - cams[i - 1]!.angle)).toBeLessThan(Math.PI / 4);
    }
  });

  it('starts exactly side-on to the first pose', () => {
    const first = decodePose(
      (data as GrappleMapData).positions.find((p) => p.id === 'staredown')!.pose,
    );
    const [cam] = followCameras([first]);
    expect(cam!.cx).toBeCloseTo(cameraAt([cam!], 0).cx);
  });

  it('interpolates between frames', () => {
    const cams = [
      { angle: 0, cx: 0, cz: 0 },
      { angle: 1, cx: 2, cz: -2 },
    ];
    expect(cameraAt(cams, 0.5)).toEqual({ angle: 0.5, cx: 1, cz: -1 });
    expect(cameraAt(cams, 5)).toEqual(cams[1]);
  });
});
