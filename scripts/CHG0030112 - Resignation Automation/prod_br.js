(function executeRule(current, previous /*null when async*/) {

    // On Update, only execute when Category or Subcategory actually changes to Human Resources > Resignations
    if (!current.isNewRecord() && !current.category.changes() && !current.subcategory.changes()) {
        return;
    }

    // 1. Set Primary Assignee (Joel Veihmeyer)
    var primaryUser = gs.getProperty('u.hr.resignation.primary_assignee', '').trim();
    if (primaryUser) {
        var primaryId = getActiveUserSysId(primaryUser);
        if (primaryId) {
            current.assigned_to = primaryId;
        }
    }

    // 2. Append Contributing Assignees & Watch List (Holly, Susan, Vinesh, Christopher)
    var listProp = gs.getProperty('u.hr.resignation.contributing_list', '');
    if (listProp) {
        var userTokens = listProp.split(',');
        var resolvedIds = [];

        for (var i = 0; i < userTokens.length; i++) {
            var uid = getActiveUserSysId(userTokens[i].trim());
            if (uid) {
                resolvedIds.push(uid);
            }
        }

        if (resolvedIds.length > 0) {
            current.additional_assignee_list = mergeGlideList(current.additional_assignee_list.toString(), resolvedIds);
            current.watch_list = mergeGlideList(current.watch_list.toString(), resolvedIds);
        }
    }

    // Helper: Resolves user_name or sys_id to an active sys_user sys_id
    function getActiveUserSysId(identifier) {
        if (!identifier) return null;
        var grUser = new GlideRecord('sys_user');
        grUser.addActiveQuery();
        var qc = grUser.addQuery('user_name', identifier);
        qc.addOrCondition('sys_id', identifier);
        grUser.setLimit(1);
        grUser.query();
        return grUser.next() ? grUser.getUniqueValue() : null;
    }

    // Helper: Merges new sys_ids into a GlideList without duplicates
    function mergeGlideList(existingStr, newIds) {
        var arr = existingStr ? existingStr.split(',') : [];
        for (var j = 0; j < newIds.length; j++) {
            if (arr.indexOf(newIds[j]) === -1) {
                arr.push(newIds[j]);
            }
        }
        return arr.join(',');
    }

})(current, previous);