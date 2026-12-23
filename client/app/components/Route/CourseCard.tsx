import React, { FC } from "react";
import { CourseCard as Card } from "../Landing/Catalog";

type Props = {
  item: any;
  isProfile?: boolean;
};

/** Same card as the home page, so courses look identical everywhere. */
const CourseCard: FC<Props> = ({ item }) => <Card c={item} />;

export default CourseCard;
