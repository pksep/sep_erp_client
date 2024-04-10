import { isNaN } from 'lodash';
import { random } from 'lodash';
import { showMessage } from '@/js/';

export default {
  data() {
    return {
      update_kolvo: null,
      keyPromptModal: null,

      selected: null,
      type_object: null
    };
  },
  methods: {
    async unmount_prompt(val) {
      this.keyPromptModal = null;
      if (!val || !this.type_object) return false;

      const data = {
        new_kolvo: this.update_kolvo,
        id_object: this.selected.id,
        type_object: this.type_object
      };

      this.selected.update_kolvo = this.update_kolvo;
      this.$emit('unmount', data);
    },
    updateKolvo(obj, e) {
      e.target.innerText = e.target.innerText.replace(/\n/g, '');
      let it = e.target.innerText;
      it = Number(it);

      if (isNaN(it) || it === '') {
        e.target.innerText = 0;
        it = 0;
        return showMessage('', 'Неверно переданы параметры', 'e');
      }

      this.selected = obj;
      this.update_kolvo = it;
      this.keyPromptModal = random(1, 999);
    }
  }
};
