/**
 * Links with [data-back-link] go to the previous page when it is on this site.
 * Otherwise (search engine, shared link, new tab) they follow their href.
 */
class BackLink {
  constructor() {
    document.querySelectorAll("[data-back-link]").forEach((link) => {
      link.addEventListener("click", (e) => {
        // Let the browser handle opening in a new tab or window
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        this.goBack(link.href);
      });
    });
  }

  goBack(fallbackUrl) {
    if (window.navigation?.currentEntry) {
      // entries() only holds this site's part of the history. Skip entries for
      // this same page (anchors), so that one click always leaves it.
      const previous = navigation
        .entries()
        .slice(0, navigation.currentEntry.index)
        .reverse()
        .find((entry) => entry.url?.split("#")[0] !== location.href.split("#")[0]);

      if (previous) {
        navigation.traverseTo(previous.key);
      } else {
        // Replace, so "Back" on the next page doesn't lead straight back here
        location.replace(fallbackUrl);
      }
      return;
    }

    // Browsers without the Navigation API
    if (history.length > 1 && document.referrer.startsWith(location.origin + "/")) {
      history.back();
    } else {
      location.href = fallbackUrl;
    }
  }
}

export default BackLink;
