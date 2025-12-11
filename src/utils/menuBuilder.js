/**
 * Build hierarchical menu tree from flat array
 * param {Array} menus - Flat array of menu items
 * param {Number|null} parentId - Parent ID to filter by
 * returns {Array} - Hierarchical menu tree
 */
export const buildMenuTree = (menus, parentId = null) => {
  return menus
    .filter(menu => menu.parent_id === parentId)
    .map(menu => ({
      id: menu.id,
      name: menu.name,
      url: menu.url,
      icon: menu.icon,
      order_number: menu.order_number,
      permissions: {
        can_view: menu.can_view,
        can_create: menu.can_create,
        can_update: menu.can_update,
        can_delete: menu.can_delete
      },
      children: buildMenuTree(menus, menu.id)
    }))
    .sort((a, b) => a.order_number - b.order_number);
};
