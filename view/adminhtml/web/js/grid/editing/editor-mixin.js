/**
 * Copyright © Swissup. All rights reserved.
 */

define([
    'jquery'
], function ($) {
    'use strict';

    return function (target) {
        return target.extend({
            
            /**
             * Store the last click event with timestamp
             */
            _lastClickEvent: null,
            _lastClickTime: 0,
            
            /**
             * Initialize and track click events
             *
             * @returns {Editor} Chainable.
             */
            initialize: function () {
                this._super();
                this._trackClickEvents();
                return this;
            },
            
            /**
             * Track click events to capture modifier keys
             */
            _trackClickEvents: function () {
                var self = this;
                
                // Listen to clicks on the document to capture the event with high priority
                $(document).on('click.enhancedGrid mousedown.enhancedGrid', function (event) {
                    self._lastClickEvent = event;
                    self._lastClickTime = Date.now();
                });
            },
            
            /**
             * Override the startEdit method to prevent inline editing
             * and redirect to the edit page instead (unless Ctrl/Cmd is pressed)
             *
             * @param {(Number|String)} id - Record identifier or index.
             * @param {Boolean} [isIndex=false] - Whether the id is an index.
             * @returns {Editor} Chainable.
             */
            startEdit: function (id, isIndex) {
                var recordId = this.getId(id, isIndex),
                    record = this.getRowData(recordId),
                    editUrl,
                    ctrlOrCmdPressed = false,
                    timeDiff;
                
                // Check if we have a recent click event (within last 500ms)
                if (this._lastClickEvent) {
                    timeDiff = Date.now() - this._lastClickTime;
                    if (timeDiff < 500) {
                        ctrlOrCmdPressed = this._lastClickEvent.ctrlKey || this._lastClickEvent.metaKey;
                    }
                }
                
                // Check if this is a CMS page or block grid
                if ((this.ns === 'cms_page_listing' || this.ns === 'cms_block_listing') && record) {
                    // If Ctrl/Cmd is pressed, allow inline editing
                    if (ctrlOrCmdPressed) {
                        console.log('Ctrl/Cmd pressed - enabling inline editing');
                        return this._super(id, isIndex);
                    }
                    
                    // Otherwise, redirect to the edit page
                    if (record.actions && record.actions.edit && record.actions.edit.href) {
                        console.log('Normal click - redirecting to edit page');
                        editUrl = record.actions.edit.href;
                        window.location.href = editUrl;
                        return this;
                    }
                }
                
                // For other grids or if no edit action found, use default behavior
                return this._super(id, isIndex);
            },
            
            /**
             * Clean up event listeners on destroy
             */
            destroy: function () {
                $(document).off('click.enhancedGrid mousedown.enhancedGrid');
                return this._super();
            }
        });
    };
});
