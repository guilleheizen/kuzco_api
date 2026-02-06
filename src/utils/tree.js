class TreeUtils {
  static build(arr, parentId = null) {
    const result = [];

    // eslint-disable-next-line no-restricted-syntax
    for (const item of arr) {
      if (item.parent === parentId) {
        item.children = this.build(arr, item.id);
        result.push(item);
      }
    }

    return result;
  }

  static transformList(originalList) {
    return originalList.map((item) => {
      const linkValues = item.links_value?.split(',') ?? [];
      const linkTypes = item.links_type?.split(',') ?? [];
      const links = linkValues.map((value, index) => ({
        value,
        type: linkTypes[index],
      }));
      return {
        ...item,
        links,
        links_value: undefined,
        links_type: undefined,
      };
    });
  }
}

module.exports = TreeUtils;
