/**
 * Rebuild the Playground page from whatever is on the Components page.
 *
 * Used two ways (same code):
 *   - Claude runs it through the Figma MCP (use_figma) after adding or changing components.
 *   - The Atlas Tokens plugin's "Rebuild Playground" button calls buildPlayground().
 *
 * Discovery is automatic: every component set / standalone component in every section of the
 * Components page (except Icons and Review) gets one default instance, in the section's order.
 * Instances sit directly in two Sections (Light, Dark via the Semantic variable mode), with no
 * wrapper frames, so one click selects the real component.
 */
async function buildPlayground() {
  var pg = figma.root.children.find(function (p) {
    return p.name === 'Playground';
  });
  if (!pg) {
    pg = figma.createPage();
    pg.name = 'Playground';
  }
  var comps = figma.root.children.find(function (p) {
    return p.name === 'Components';
  });
  if (!comps) throw new Error('No "Components" page found.');
  await figma.setCurrentPageAsync(comps);
  var groups = comps.children
    .filter(function (n) {
      return n.type === 'SECTION' && n.name !== 'Icons' && n.name !== 'Review';
    })
    .sort(function (a, b) {
      return a.y - b.y;
    })
    .map(function (sec) {
      return [
        sec.name,
        sec.children
          .filter(function (n) {
            return n.type === 'COMPONENT_SET' || n.type === 'COMPONENT';
          })
          .sort(function (a, b) {
            return a.y - b.y || a.x - b.x;
          }),
      ];
    });
  await figma.setCurrentPageAsync(pg);
  // keep anything the user added to the page; replace only our two sections
  pg.children
    .filter(function (n) {
      return n.name === 'Playground · Light' || n.name === 'Playground · Dark';
    })
    .forEach(function (n) {
      n.remove();
    });
  var colls = await figma.variables.getLocalVariableCollectionsAsync();
  var sem = colls.find(function (c) {
    return c.name === 'Semantic';
  });
  var modeId = function (name) {
    return sem.modes.find(function (m) {
      return m.name === name;
    }).modeId;
  };
  var vars = await figma.variables.getLocalVariablesAsync();
  var paint = function (role) {
    var v = vars.find(function (x) {
      return x.variableCollectionId === sem.id && x.name === 'color/' + role;
    });
    return [
      figma.variables.setBoundVariableForPaint(
        { type: 'SOLID', color: { r: 0, g: 0, b: 0 } },
        'color',
        v,
      ),
    ];
  };
  var styles = await figma.getLocalTextStylesAsync();
  var TS = {};
  for (var i = 0; i < styles.length; i++) {
    TS[styles[i].name.replace('type/', '')] = styles[i];
    await figma.loadFontAsync(styles[i].fontName);
  }
  await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  var total = 0;
  var build = async function (title, mode, x0) {
    var sec = figma.createSection();
    pg.appendChild(sec);
    sec.name = title;
    sec.x = x0;
    sec.y = 0;
    sec.setExplicitVariableModeForCollection(sem, modeId(mode));
    try {
      sec.fills = paint('bg');
    } catch (e) {}
    var text = async function (str, style, role, x, y, w) {
      var t = figma.createText();
      sec.appendChild(t);
      await t.setTextStyleIdAsync(TS[style].id);
      t.characters = str;
      t.fills = paint(role);
      t.x = x;
      t.y = y;
      if (w) {
        t.resize(w, t.height);
        t.textAutoResize = 'HEIGHT';
      }
      return t;
    };
    var PAD = 64,
      W = 1600,
      y = PAD;
    await text('PLAYGROUND', 'caption', 'primary', PAD, y);
    y += 24;
    var h = await text('Try any component · ' + mode, 'display-md', 'fg', PAD, y);
    y += h.height + 12;
    var intro = await text(
      'Every item here is an instance of the real component from the Components page. Click one to select it, then change its properties in the right panel; every combination exists. Leave the main components on the Components page alone while testing. This page is rebuilt automatically when components are added.',
      'body-lg',
      'fg-muted',
      PAD,
      y,
      W - PAD * 2,
    );
    y += intro.height + 56;
    var count = 0;
    for (var g = 0; g < groups.length; g++) {
      var name = groups[g][0],
        list = groups[g][1];
      if (!list.length) continue;
      var gh = await text(name, 'heading-lg', 'fg', PAD, y);
      gh.name = 'Heading / ' + name;
      y += gh.height + 24;
      var x = PAD,
        rowH = 0;
      for (var k = 0; k < list.length; k++) {
        var c = list[k];
        var inst = (c.type === 'COMPONENT_SET' ? c.defaultVariant : c).createInstance();
        sec.appendChild(inst);
        inst.name = c.name;
        var w = Math.max(inst.width, 120);
        if (x > PAD && x + w > W - PAD) {
          x = PAD;
          y += rowH + 48;
          rowH = 0;
        }
        var cap = await text(c.name, 'caption', 'fg-subtle', x, y);
        cap.name = 'Label / ' + c.name;
        cap.locked = true;
        inst.x = x;
        inst.y = y + 22;
        x += w + 48;
        rowH = Math.max(rowH, inst.height + 22);
        count++;
      }
      y += rowH + 72;
    }
    sec.resizeWithoutConstraints(W, y);
    total += count;
    return sec;
  };
  await build('Playground · Light', 'Light', 0);
  await build('Playground · Dark', 'Dark', 1760);
  return {
    instances: total / 2,
    groups: groups.map(function (g) {
      return g[0] + ' (' + g[1].length + ')';
    }),
  };
}
