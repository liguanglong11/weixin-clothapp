'use strict';

Component({
  options: {
    styleIsolation: 'apply-shared'
  },
  properties: {
    eyebrow: {
      type: String,
      value: 'NOTHING HERE YET'
    },
    title: {
      type: String,
      value: '这里还是空的'
    },
    description: {
      type: String,
      value: ''
    },
    actionLabel: {
      type: String,
      value: ''
    }
  },
  methods: {
    handleAction() {
      this.triggerEvent('action');
    }
  }
});
