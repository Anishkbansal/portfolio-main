import { sakuraTheme } from './sakura/sakuraTheme';
import { initSakura2D, updateSakura2D } from './sakura/sakura2D';
import Sakura3D from './sakura/Sakura3D';

import { jungleTheme } from './jungle/jungleTheme';
import { initJungle2D, updateJungle2D } from './jungle/jungle2D';
import Jungle3D from './jungle/Jungle3D';

import { heavenTheme } from './heaven/heavenTheme';
import { initHeaven2D, updateHeaven2D } from './heaven/heaven2D';
import Heaven3D from './heaven/Heaven3D';

import { spaceTheme } from './space/spaceTheme';
import { initSpace2D, updateSpace2D } from './space/space2D';
import Space3D from './space/Space3D';

export const themes = {
  sakura: {
    ...sakuraTheme,
    Scene3DComponent: Sakura3D,
    init2D: initSakura2D,
    update2D: updateSakura2D
  },
  jungle: {
    ...jungleTheme,
    Scene3DComponent: Jungle3D,
    init2D: initJungle2D,
    update2D: updateJungle2D
  },
  heaven: {
    ...heavenTheme,
    Scene3DComponent: Heaven3D,
    init2D: initHeaven2D,
    update2D: updateHeaven2D
  },
  space: {
    ...spaceTheme,
    Scene3DComponent: Space3D,
    init2D: initSpace2D,
    update2D: updateSpace2D
  }
};

export const themeList = [themes.sakura, themes.jungle, themes.heaven, themes.space];
export const defaultThemeId = 'sakura';
