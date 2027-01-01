(function () {
  'use strict';

  var CSV_PATH = 'data/master-dataset.csv';

  var GROUPS = [
    { name: 'Study', colour: '#334155', cols: [
      ['record_id', 'ID'], ['Title', 'Title'], ['Publication', 'Venue'],
      ['Year', 'Year'], ['PubType', 'Paper type']
    ]},
    { name: 'A · Shared world', colour: '#0f766e', cols: [
      ['world_fidelity', 'World fidelity'], ['space_config', 'Space config']
    ]},
    { name: 'B · Interaction design', colour: '#1d4ed8', cols: [
      ['collab_cues', 'Cues'], ['view_config', 'View config'],
      ['collab_grain', 'Grain'], ['human_rep', 'Human rep.']
    ]},
    { name: 'C · Collaboration organisation', colour: '#7c3aed', cols: [
      ['collab_scale', 'Scale'], ['comm_topology', 'Topology'],
      ['role_symmetry', 'Role symmetry'], ['collab_sync', 'Temporal coupling'],
      ['collab_location', 'Location']
    ]},
    { name: 'D · AI agency', colour: '#b45309', cols: [
      ['ai_role', 'AI role']
    ]},
    { name: 'Study metadata', colour: '#475569', cols: [
      ['xr_modality', 'Modality'], ['application_domain', 'Domain'],
      ['task_intensity', 'Task intensity'], ['eval_type', 'Evaluation'],
      ['n_participants', 'n'], ['session_count', 'Sessions'],
      ['outcome_measures', 'Outcome groups'], ['design_type', 'Design'],
      ['claim_dv_match', 'Claim–DV match'],
      ['collab_process_measure', 'Process measures']
    ]},
    { name: 'Reporting practice', colour: '#be123c', cols: [
      ['gender_reported', 'Gender'], ['age_reported', 'Age'],
      ['region_reported', 'Region'], ['disability_reported', 'Disability'],
      ['xr_experience_reported', 'XR exp.'],
      ['effect_size_reported', 'Effect size'], ['power_reported', 'Power'],
      ['ci_reported', 'CIs'], ['preregistered', 'Prereg.'],
      ['exact_p_reported', 'Exact p'], ['multiple_comparison_correction', 'Mult. comp.'],
      ['open_data', 'Open data'], ['open_code', 'Open code']
    ]},
    { name: 'AI reproducibility', colour: '#0369a1', cols: [
      ['ai_model_named', 'Model named'], ['model_version_pinned', 'Version pinned'],
      ['api_or_checkpoint_pinned', 'API/ckpt'], ['decoding_params_reported', 'Decoding params'],
      ['prompt_shared', 'Prompt'], ['stochastic_outputs_acknowledged', 'Stochasticity'],
      ['ai_claimed_depth', 'Claimed depth']
    ]}
  ];

  var FLAT = [];
  GROUPS.forEach(function (g) { g.cols.forEach(function (c) { FLAT.push(c); }); });

  var NUMERIC = { Year: 1, n_participants: 1 };

  function el(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function cell(v) {
    v = (v == null ? '' : String(v)).trim();
    if (!v) return '<span class="db-empty">—</span>';
    if (v.indexOf('|') !== -1) {
      return v.split('|').map(function (p) { return esc(p.trim()); })
              .join('<span class="db-pipe">|</span>');
    }
    return esc(v);
  }

  function buildHead() {
    var g = '<tr class="db-group-row"><th style="background:#0f172a"></th>';
    GROUPS.forEach(function (grp) {
      g += '<th colspan="' + grp.cols.length + '" style="background:' + grp.colour + '">'
         + esc(grp.name) + '</th>';
    });
    g += '</tr>';

    var c = '<tr class="db-col-row"><th class="col-idx">#</th>';
    FLAT.forEach(function (col) { c += '<th>' + esc(col[1]) + '</th>'; });
    c += '</tr>';

    el('db-thead').innerHTML = g + c;
  }

  function buildBody(rows) {
    var out = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var tds = '<td class="col-idx">' + (i + 1) + '</td>';
      for (var j = 0; j < FLAT.length; j++) {
        var key = FLAT[j][0];
        var cls = key === 'Title' ? ' class="col-title"'
                : key === 'record_id' ? ' class="col-id"'
                : NUMERIC[key] ? ' class="num"' : '';
        tds += '<td' + cls + '>' + cell(r[key]) + '</td>';
      }
      out.push('<tr>' + tds + '</tr>');
    }
    el('db-tbody').innerHTML = out.join('');
  }

  Papa.parse(CSV_PATH, {
    download: true,
    header: true,
    skipEmptyLines: true,
    complete: function (res) {
      var rows = (res.data || []).filter(function (r) {
        return (r.record_id || '').trim();
      });

      if (!rows.length) {
        el('db-loading').outerHTML =
          '<div class="db-error">No included records found in ' + esc(CSV_PATH) + '.</div>';
        return;
      }

      buildHead();
      buildBody(rows);

      el('db-loading').classList.add('d-none');
      el('db-table').classList.remove('d-none');

    },
    error: function (err) {
      el('db-loading').outerHTML =
        '<div class="db-error">Could not load ' + esc(CSV_PATH) + ': ' + esc(err && err.message) + '</div>';
    }
  });
})();
