#' Create an interactive crowd chart
#'
#' @description
#' A crowd chart draws one little figure per row of the data: one person, one
#' figure. Buttons at the top of the chart regroup the crowd by one of several
#' categorical columns (for example gender, age band or region), and the
#' figures walk to their new group, so readers see the same people sorted in
#' different ways. Each group stacks its figures into a column (or a row), so
#' the groups also read as the bars of a bar chart.
#'
#' The figures are neutral people (short hair, trousers) that differ by their
#' pose (waving, hands on hips, walking...) or by what they carry or wear (a
#' cap, headphones, a bag, a coffee cup), never by gender cues, and in their
#' height, so the crowd looks like a crowd. Each person keeps the same figure
#' when the crowd is regrouped.
#'
#' @section Interactions:
#' \itemize{
#'   \item Click a button (or press the left and right arrow keys on the
#'     focused chart) to regroup the crowd. The figures walk to their new
#'     group and the counts tick up as they arrive.
#'   \item Hover a figure to see who it is (\code{label}) and every category
#'     it belongs to.
#'   \item Hover a group to highlight its members and see its size and share,
#'     and, with \code{color_by}, how it splits by that column.
#'   \item Click a figure to follow it: a ring marks it and it stays marked
#'     while the crowd is regrouped, so readers can see where one person ends
#'     up. Click it again to let it go.
#'   \item With \code{color_by}, click a legend entry to highlight those
#'     people in every grouping (click it again to clear). Escape clears the
#'     highlight and the followed figures.
#' }
#'
#' @section Shiny:
#' Inside Shiny, with \code{r2d3::d3Output("id")} and \code{r2d3::renderD3()},
#' \code{input$id_view} is set to the label of the grouping that is shown,
#' and clicking a figure sets \code{input$id_clicked} to a list with
#' \code{row} (its row number in \code{data}), \code{label} and
#' \code{following}. The grouping and the followed figures are kept when the
#' chart is re-rendered, and the figures walk from where they stood.
#'
#' @param data A data frame with one row per person (at most 5000 rows).
#' @param groups A character vector with the names of the categorical
#'   columns to group the crowd by, one button each. Name the elements to
#'   set the labels of the buttons, as in
#'   \code{c(Gender = "gender", Age = "age_band")}; unnamed elements use the
#'   column name. The groups follow the levels of a factor, the sorted values
#'   of a numeric column, or the order of first appearance otherwise.
#' @param color_by Optional. The name of a categorical column that colours
#'   the figures in every grouping (with a legend), so that a grouping by age
#'   can show the gender of each person, for instance. By default the figures
#'   take the colour of their group.
#' @param label Optional. The name of a column with a name or label for each
#'   person, shown in the tooltip.
#' @param start Which grouping to show first: its position in \code{groups},
#'   its label or its column name. \code{0} starts with the whole crowd
#'   together (\code{all_label}). Defaults to \code{1}.
#' @param all_label The label of the button that gathers the whole crowd in
#'   one group. Defaults to \code{"Everyone"}. \code{NULL} removes it. The
#'   crowd also gathers there before it splits into the first grouping when
#'   the chart comes into view.
#' @param direction \code{"auto"} (default), \code{"vertical"} (one column
#'   per group, growing up from a baseline) or \code{"horizontal"} (one row
#'   per group, growing to the right). \code{"auto"} picks, for each grouping,
#'   the direction that gives the largest figures: columns for a few groups,
#'   rows for many.
#' @param sort_groups Whether to order the groups from the largest to the
#'   smallest instead of the order of the levels. Defaults to \code{FALSE}.
#' @param colors Optional. A character vector of colours. A named vector
#'   matches the names to the groups (or to the levels of \code{color_by});
#'   an unnamed vector is recycled. A single colour paints the whole crowd.
#'   Defaults to the ddplot palette.
#' @param figure_size Optional. The height of a figure in pixels. By default
#'   the figures are as large as the chart allows (up to
#'   \code{max_figure_size}), for every grouping.
#' @param max_figure_size The largest height of a figure, in pixels, when
#'   \code{figure_size} is not given. Defaults to \code{44}.
#' @param vary_figures Whether to draw figures in several poses, with several
#'   objects and heights (\code{TRUE}, default) or all alike (\code{FALSE}).
#' @param show_counts What to show above each group: \code{"both"} (default,
#'   the number of people and the share), \code{"count"}, \code{"percent"}
#'   or \code{"none"}.
#' @param legend Whether to show the legend of \code{color_by}. Defaults to
#'   \code{TRUE}.
#' @param hover Whether to show tooltips and highlight on hover. Defaults to
#'   \code{TRUE}.
#' @param animate Whether the figures walk to their groups. Defaults to
#'   \code{TRUE}. The chart stays still for visitors who prefer reduced
#'   motion.
#' @param animation_duration The duration of a walk in milliseconds.
#'   Defaults to \code{1000}.
#' @param autoplay The number of seconds between two groupings to cycle
#'   through them on their own, until the reader clicks a button. Defaults to
#'   \code{0} (off).
#' @param na_label The label of the group of missing values, drawn in grey
#'   unless \code{colors} names it. Defaults to \code{"Missing"}.
#' @param title Optional. The title of the chart.
#' @param subtitle Optional. A subtitle under the title.
#' @param title_font_size Font size of the title in pixels. Defaults to
#'   \code{18}.
#' @param label_font_size Font size of the group labels, the counts and the
#'   buttons in pixels. Defaults to \code{12}.
#' @param font The font family used for all text. Defaults to
#'   \code{"Verdana, Geneva, Tahoma, sans-serif"}.
#' @param bg_col Background colour. Defaults to \code{"white"}.
#' @param text_col Colour of the text. Defaults to \code{"#333333"}.
#' @param accent_col Colour of the selected button and of the ring of the
#'   followed figures. Defaults to \code{"#4269d0"}.
#' @param width Optional. The width of the SVG output.
#' @param height Optional. The height of the SVG output.
#'
#' @return An interactive SVG crowd chart.
#' @export
#'
#' @examples
#' # A made-up team of 60 people
#' set.seed(42)
#' team <- data.frame(
#'   name = paste("Person", 1:60),
#'   role = sample(c("Engineering", "Design", "Sales", "Support"), 60,
#'                 replace = TRUE, prob = c(0.4, 0.15, 0.25, 0.2)),
#'   age_band = cut(sample(22:64, 60, replace = TRUE),
#'                  breaks = c(20, 30, 40, 50, 65),
#'                  labels = c("20s", "30s", "40s", "50 and over")),
#'   site = sample(c("Office", "Remote", "Hybrid"), 60, replace = TRUE)
#' )
#'
#' crowd_chart(
#'   team,
#'   groups = c(Role = "role", Age = "age_band", Site = "site"),
#'   label  = "name",
#'   title  = "Who is on the team?",
#'   subtitle = "One figure per person: pick a grouping"
#' )
#'
#' # Colour by one column while grouping by the others
#' crowd_chart(
#'   team,
#'   groups   = c(Age = "age_band", Role = "role"),
#'   color_by = "site",
#'   colors   = c(Office = "#4269d0", Remote = "#efb118", Hybrid = "#3ca951"),
#'   label    = "name",
#'   all_label = NULL,
#'   direction = "horizontal"
#' )
#'
#' # The characters of Star Wars, in a single colour
#' library(dplyr)
#'
#' sw <- starwars %>%
#'   mutate(
#'     species = ifelse(species %in% c("Human", "Droid", "Gungan"),
#'                      species, "Other"),
#'     height  = cut(height, breaks = c(0, 150, 180, 200, Inf),
#'                   labels = c("Under 1.5 m", "1.5 to 1.8 m",
#'                              "1.8 to 2 m", "Over 2 m"))
#'   )
#'
#' crowd_chart(
#'   sw,
#'   groups = c(Gender = "gender", Species = "species", Height = "height"),
#'   label  = "name",
#'   colors = "#6b4e9c",
#'   sort_groups = TRUE,
#'   na_label = "Unknown"
#' )
crowd_chart <- function(
    data,
    groups,
    color_by           = NULL,
    label              = NULL,
    start              = 1,
    all_label          = "Everyone",
    direction          = "auto",
    sort_groups        = FALSE,
    colors             = NULL,
    figure_size        = NULL,
    max_figure_size    = 44,
    vary_figures       = TRUE,
    show_counts        = "both",
    legend             = TRUE,
    hover              = TRUE,
    animate            = TRUE,
    animation_duration = 1000,
    autoplay           = 0,
    na_label           = "Missing",
    title              = NULL,
    subtitle           = NULL,
    title_font_size    = 18,
    label_font_size    = 12,
    font               = "Verdana, Geneva, Tahoma, sans-serif",
    bg_col             = "white",
    text_col           = "#333333",
    accent_col         = "#4269d0",
    width              = NULL,
    height             = NULL
) {

  ck_df(data)
  if (nrow(data) > 5000) {
    stop("'data' has ", nrow(data), " rows: crowd_chart() draws one figure per ",
         "row and accepts at most 5000. Sample or aggregate the data first.")
  }

  if (!is.character(groups) || length(groups) == 0 || anyNA(groups)) {
    stop("'groups' must be a character vector of column names")
  }
  for (g in groups) ck_col(data, g, "groups")
  group_labels <- names(groups)
  if (is.null(group_labels)) group_labels <- rep("", length(groups))
  group_labels[group_labels == ""] <- groups[group_labels == ""]

  ck_col(data, color_by, "color_by", null_ok = TRUE)
  ck_col(data, label, "label", null_ok = TRUE)

  all_label <- ck_string(all_label, "all_label")
  na_label  <- ck_string(na_label, "na_label", null_ok = FALSE)

  if (!is.character(direction) || length(direction) != 1 ||
      !direction %in% c("auto", "vertical", "horizontal")) {
    stop("'direction' must be one of 'auto', 'vertical' or 'horizontal'")
  }
  if (!is.character(show_counts) || length(show_counts) != 1 ||
      !show_counts %in% c("both", "count", "percent", "none")) {
    stop("'show_counts' must be one of 'both', 'count', 'percent' or 'none'")
  }

  ck_flag(sort_groups, "sort_groups")
  ck_flag(vary_figures, "vary_figures")
  ck_flag(legend, "legend")
  ck_flag(hover, "hover")
  ck_flag(animate, "animate")
  if (!is.null(figure_size)) ck_num(figure_size, "figure_size", min = 4)
  ck_num(max_figure_size, "max_figure_size", min = 4)
  ck_num(animation_duration, "animation_duration", min = 0)
  ck_num(autoplay, "autoplay", min = 0)
  ck_num(title_font_size, "title_font_size", min = 1)
  ck_num(label_font_size, "label_font_size", min = 1)
  title    <- ck_string(title, "title")
  subtitle <- ck_string(subtitle, "subtitle")
  ck_font(font)

  # the views: the whole crowd (optional), then one per grouping column
  n_all <- if (is.null(all_label)) 0 else 1
  if (is.numeric(start)) {
    if (length(start) != 1 || is.na(start) || start != round(start) ||
        start < 1 - n_all || start > length(groups)) {
      if (1 - n_all == length(groups)) stop("'start' must be ", length(groups))
      stop("'start' must be a whole number from ", 1 - n_all, " to ", length(groups))
    }
    start_index <- start - 1 + n_all
  } else if (is.character(start) && length(start) == 1 && !is.na(start)) {
    hit <- unname(which(group_labels == start | groups == start))
    if (!is.null(all_label) && start == all_label) {
      start_index <- 0
    } else if (length(hit)) {
      start_index <- hit[1] - 1 + n_all
    } else {
      stop("'start' must be one of the labels or columns of 'groups'")
    }
  } else {
    stop("'start' must be a number or a label of 'groups'")
  }

  levels_of <- function(v) {
    lv <- ck_levels(v)
    x  <- as.character(v)
    if (anyNA(x)) {
      x[is.na(x)] <- na_label
      lv <- c(setdiff(lv, na_label), na_label)
    }
    list(values = x, levels = lv)
  }

  plot_data <- data.frame(row = seq_len(nrow(data)))
  if (!is.null(label)) {
    lab <- as.character(data[[label]])
    lab[is.na(lab)] <- ""
    plot_data$label <- lab
  }

  views <- vector("list", length(groups))
  for (k in seq_along(groups)) {
    lv  <- levels_of(data[[groups[k]]])
    key <- paste0("g", k)
    plot_data[[key]] <- lv$values
    views[[k]] <- list(label = group_labels[k], column = groups[[k]],
                       key = key, levels = as.list(lv$levels))
  }

  color_info <- NULL
  if (!is.null(color_by)) {
    lv <- levels_of(data[[color_by]])
    plot_data$color <- lv$values
    color_info <- list(label = color_by, levels = as.list(lv$levels))
  }

  color_names <- NULL
  if (!is.null(colors)) {
    if (!is.character(colors) || length(colors) == 0 || anyNA(colors)) {
      stop("'colors' must be a character vector of colours")
    }
    if (!is.null(names(colors)) && any(names(colors) != "")) {
      color_names <- as.list(names(colors))
    }
    colors <- as.list(unname(colors))
  }

  r2d3::r2d3(
    data   = plot_data,
    script = chart_script("crowdchart.js"),
    options = list(
      views             = views,
      allLabel          = all_label,
      start             = start_index,
      colorBy           = color_info,
      direction         = direction,
      sortGroups        = sort_groups,
      colors            = colors,
      colorNames        = color_names,
      figureSize        = figure_size,
      maxFigureSize     = max_figure_size,
      varyFigures       = vary_figures,
      showCounts        = show_counts,
      legend            = legend,
      hover             = hover,
      animate           = animate,
      animationDuration = animation_duration,
      autoplay          = autoplay,
      naLabel           = na_label,
      title             = title,
      subtitle          = subtitle,
      titleFontSize     = title_font_size,
      labelFontSize     = label_font_size,
      font              = font,
      bgcol             = bg_col,
      textCol           = text_col,
      accentCol         = accent_col
    ),
    width  = width,
    height = height
  )
}
