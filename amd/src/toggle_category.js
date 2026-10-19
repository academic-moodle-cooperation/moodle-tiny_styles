// This file is part of Moodle - https://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <https://www.gnu.org/licenses/>.

/**
 * Enables toggling the categories enabled/disabled seamlessly.
 *
 * @ package tiny_styles
 * @author Karri Pajarinen
 * @copyright Academic Moodle Cooperation {@link http://www.academic-moodle-cooperation.org}
 * @license http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

define(['core/ajax', 'core/notification', 'core/str'], function(Ajax, Notification, Str) {
    /**
     * Promise resolving to the show/hide labels, otherwise returns "[[hide,core]]" placeholder.
     * @type {Promise<string[]>}
     */
    let labels = null;

    /**
     * Toggle the visibility icon based on new state
     *
     * @param {HTMLElement} button - The button element
     * @param {number} newState - The new visibility state (1 for visible, 0 for hidden)
     * @returns {Promise<void>}
     */
    const updateIcon = async(button, newState) => {
        const icon = button.querySelector('.enabled-icon');
        if (!icon) {
            return;
        }
        const [show, hide] = await labels;
        if (newState === 1) {
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
            button.title = hide;
        } else {
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
            button.title = show;
        }
    };

    const init = () => {
        labels = Str.get_strings([
            {key: 'show', component: 'core'},
            {key: 'hide', component: 'core'},
        ]);

        const buttons = document.querySelectorAll('.toggle-enable');
        buttons.forEach(button => {
            button.addEventListener('click', async(event) => {
                event.preventDefault();

                const categoryid = parseInt(button.dataset.id);
                if (isNaN(categoryid)) {
                    return;
                }
                // Button disabled to prevent multiple clicks.
                button.disabled = true;

                try {
                    const response = await Ajax.call([{
                        methodname: 'tiny_styles_toggle_category',
                        args: {
                            categoryid: categoryid
                        }
                    }])[0];

                    if (response.success) {
                        await updateIcon(button, response.newstate);
                    }

                } catch (error) {
                    Notification.exception(error);
                } finally {
                    button.disabled = false;
                }
            });
        });
    };

    return {init};
});
